import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useFormState } from '../hooks/useFormState';
import { defaultForm } from '../types';
import type { AttendanceForm } from '../types';

describe('useFormState', () => {
  /**
   * Test 1: Initialization
   * form starts with initialForm, empty stacks, canUndo/canRedo false
   */
  it('inicializa com initialForm, stacks vazios e canUndo/canRedo false', () => {
    const initialForm = { ...defaultForm, patientName: 'João Silva' };

    const { result } = renderHook(() => useFormState(initialForm));

    expect(result.current.form).toEqual(initialForm);
    expect(result.current.undoStack).toEqual([]);
    expect(result.current.redoStack).toEqual([]);
    expect(result.current.canUndo).toBe(false);
    expect(result.current.canRedo).toBe(false);
  });

  /**
   * Test 2: updateForm basic behavior
   * Changes field value, pushes to undo stack, clears redo stack
   */
  it('updateForm altera valor do campo e empilha no undo', () => {
    const { result } = renderHook(() => useFormState({ ...defaultForm }));

    act(() => {
      result.current.updateForm('patientName', 'Maria Santos');
    });

    expect(result.current.form.patientName).toBe('Maria Santos');
    expect(result.current.undoStack.length).toBe(1);
    expect(result.current.undoStack[0].patientName).toBe('');
    expect(result.current.redoStack).toEqual([]);
    expect(result.current.canUndo).toBe(true);
    expect(result.current.canRedo).toBe(false);
  });

  /**
   * Test 3: Undo/Redo cycle
   * updateForm → handleUndo restores previous → handleRedo restores next
   */
  it('ciclo undo/redo completo restaura estados anteriores', () => {
    const { result } = renderHook(() => useFormState({ ...defaultForm }));

    // Primeiro update
    act(() => {
      result.current.updateForm('patientName', 'João');
    });
    expect(result.current.form.patientName).toBe('João');

    // Undo
    act(() => {
      result.current.handleUndo();
    });
    expect(result.current.form.patientName).toBe('');
    expect(result.current.canUndo).toBe(false);
    expect(result.current.canRedo).toBe(true);

    // Redo
    act(() => {
      result.current.handleRedo();
    });
    expect(result.current.form.patientName).toBe('João');
    expect(result.current.canUndo).toBe(true);
    expect(result.current.canRedo).toBe(false);
  });

  /**
   * Test 4: canUndo and canRedo reflect stack state
   */
  it('canUndo e canRedo refletem estado das stacks corretamente', () => {
    const { result } = renderHook(() => useFormState({ ...defaultForm }));

    expect(result.current.canUndo).toBe(false);
    expect(result.current.canRedo).toBe(false);

    act(() => {
      result.current.updateForm('chiefComplaint', 'Dor lombar');
    });

    expect(result.current.canUndo).toBe(true);
    expect(result.current.canRedo).toBe(false);

    act(() => {
      result.current.handleUndo();
    });

    expect(result.current.canUndo).toBe(false);
    expect(result.current.canRedo).toBe(true);
  });

  /**
   * Test 5: Undo stack limit
   * Max 30 entries, oldest dropped
   */
  it('undo stack mantém máximo de 30 entradas', () => {
    const { result } = renderHook(() => useFormState({ ...defaultForm }));

    // Make 35 updates
    act(() => {
      for (let i = 0; i < 35; i++) {
        result.current.updateForm('notes', `entry ${i}`);
      }
    });

    expect(result.current.undoStack.length).toBe(30);
    expect(result.current.undoStack[0].notes).toBe('entry 33');
    expect(result.current.undoStack[29].notes).toBe('entry 4');
  });

  /**
   * Test 6: Multiple undos
   * Can undo multiple steps in sequence
   */
  it('permite múltiplos undos em sequência', () => {
    const { result } = renderHook(() => useFormState({ ...defaultForm }));

    act(() => {
      result.current.updateForm('patientName', 'João');
      result.current.updateForm('chiefComplaint', 'Dor');
      result.current.updateForm('painScore', '8');
    });

    expect(result.current.form.patientName).toBe('João');
    expect(result.current.form.chiefComplaint).toBe('Dor');
    expect(result.current.form.painScore).toBe('8');
    expect(result.current.undoStack.length).toBe(3);

    // Undo 1
    act(() => {
      result.current.handleUndo();
    });
    expect(result.current.form.painScore).toBe('');

    // Undo 2
    act(() => {
      result.current.handleUndo();
    });
    expect(result.current.form.chiefComplaint).toBe('');

    // Undo 3
    act(() => {
      result.current.handleUndo();
    });
    expect(result.current.form.patientName).toBe('');
    expect(result.current.canUndo).toBe(false);
  });

  /**
   * Test 7: Redo cleared on new change
   * After undo then updateForm, redo is empty
   */
  it('redo é limpo quando novo updateForm ocorre após undo', () => {
    const { result } = renderHook(() => useFormState({ ...defaultForm }));

    act(() => {
      result.current.updateForm('patientName', 'João');
      result.current.updateForm('chiefComplaint', 'Dor');
    });

    expect(result.current.canRedo).toBe(false);

    act(() => {
      result.current.handleUndo();
    });

    expect(result.current.canRedo).toBe(true);

    act(() => {
      result.current.updateForm('notes', 'Nova observação');
    });

    expect(result.current.redoStack).toEqual([]);
    expect(result.current.canRedo).toBe(false);
  });

  /**
   * Test 8: Deep clone of instrumentScores
   * When instrumentScores has data, undo snapshot has independent copy
   */
  it('deep clona instrumentScores quando há scores', () => {
    const formWithScores: AttendanceForm = {
      ...defaultForm,
      instrumentScores: {
        DN4: { score: 5, max: 10, label: 'Positive DN4' },
        'PHQ-9': { score: 12, max: 27, label: 'Moderate depression' },
      },
    };

    const { result } = renderHook(() => useFormState(formWithScores));

    act(() => {
      result.current.updateForm('patientName', 'Maria');
    });

    // Modify the current instrumentScores
    act(() => {
      result.current.setForm((current) => ({
        ...current,
        instrumentScores: {
          ...current.instrumentScores,
          DN4: { score: 7, max: 10, label: 'More positive' },
        },
      }));
    });

    // Undo and check that snapshot is independent
    act(() => {
      result.current.handleUndo();
    });

    expect(result.current.form.instrumentScores?.DN4.score).toBe(5);
    expect(result.current.form.instrumentScores?.['PHQ-9'].score).toBe(12);
  });

  /**
   * Test 9: No deep clone when instrumentScores empty
   * Spread is sufficient
   */
  it('não deep clona quando instrumentScores está vazio', () => {
    const { result } = renderHook(() =>
      useFormState({
        ...defaultForm,
        instrumentScores: {},
      })
    );

    act(() => {
      result.current.updateForm('patientName', 'João');
    });

    expect(result.current.undoStack.length).toBe(1);
    expect(result.current.undoStack[0].instrumentScores).toEqual({});

    // The snapshot should be a shallow copy
    expect(result.current.undoStack[0]).not.toBe(
      result.current.form
    );
  });

  /**
   * Test 10: currentPatientName
   * Trims whitespace from form.patientName
   */
  it('currentPatientName remove espaços em branco', () => {
    const { result } = renderHook(() =>
      useFormState({
        ...defaultForm,
        patientName: '  João Silva  ',
      })
    );

    expect(result.current.currentPatientName).toBe('João Silva');
  });

  it('currentPatientName atualiza quando patientName muda', () => {
    const { result } = renderHook(() =>
      useFormState({
        ...defaultForm,
        patientName: 'João',
      })
    );

    expect(result.current.currentPatientName).toBe('João');

    act(() => {
      result.current.updateForm('patientName', '  Maria Santos  ');
    });

    expect(result.current.currentPatientName).toBe('Maria Santos');
  });

  /**
   * Test 11: draftInProgress
   * False for defaultForm, true when any non-auto-filled field differs
   */
  it('draftInProgress é false para defaultForm', () => {
    const { result } = renderHook(() => useFormState({ ...defaultForm }));

    expect(result.current.draftInProgress).toBe(false);
  });

  it('draftInProgress é true quando campo não auto-filled foi alterado', () => {
    const { result } = renderHook(() =>
      useFormState({ ...defaultForm })
    );

    act(() => {
      result.current.updateForm('patientName', 'João');
    });

    expect(result.current.draftInProgress).toBe(true);
  });

  it('draftInProgress é true quando chiefComplaint foi preenchido', () => {
    const { result } = renderHook(() =>
      useFormState({ ...defaultForm })
    );

    act(() => {
      result.current.updateForm('chiefComplaint', 'Dor no pé esquerdo');
    });

    expect(result.current.draftInProgress).toBe(true);
  });

  /**
   * Test 12: draftInProgress ignores auto-filled fields
   * appointmentDate, visitTime, examMode changes don't trigger draft
   */
  it('draftInProgress ignora alterações em appointmentDate', () => {
    const { result } = renderHook(() =>
      useFormState({ ...defaultForm })
    );

    act(() => {
      result.current.updateForm('appointmentDate', '2026-03-25');
    });

    expect(result.current.draftInProgress).toBe(false);
  });

  it('draftInProgress ignora alterações em visitTime', () => {
    const { result } = renderHook(() =>
      useFormState({ ...defaultForm })
    );

    act(() => {
      result.current.updateForm('visitTime', '14:30');
    });

    expect(result.current.draftInProgress).toBe(false);
  });

  it('draftInProgress ignora alterações em examMode', () => {
    const { result } = renderHook(() =>
      useFormState({ ...defaultForm })
    );

    act(() => {
      result.current.updateForm('examMode', 'alterado');
    });

    expect(result.current.draftInProgress).toBe(false);
  });

  it('draftInProgress é true quando campo substantivo + auto-filled foi alterado', () => {
    const { result } = renderHook(() =>
      useFormState({ ...defaultForm })
    );

    act(() => {
      result.current.updateForm('appointmentDate', '2026-03-25');
      result.current.updateForm('patientName', 'João');
    });

    expect(result.current.draftInProgress).toBe(true);
  });

  /**
   * Test 13: draftInProgress detects object fields
   * instrumentScores with keys triggers draft
   */
  it('draftInProgress é true quando instrumentScores tem scores', () => {
    const { result } = renderHook(() =>
      useFormState({ ...defaultForm })
    );

    act(() => {
      result.current.updateForm('instrumentScores', {
        DN4: { score: 5, max: 10, label: 'Positive' },
      });
    });

    expect(result.current.draftInProgress).toBe(true);
  });

  it('draftInProgress é false quando instrumentScores está vazio', () => {
    const { result } = renderHook(() =>
      useFormState({
        ...defaultForm,
        instrumentScores: {},
      })
    );

    expect(result.current.draftInProgress).toBe(false);
  });

  /**
   * Test 14: setForm direct update
   * Manual form updates via setForm work correctly
   */
  it('setForm permite atualização manual direta', () => {
    const { result } = renderHook(() =>
      useFormState({ ...defaultForm })
    );

    const newForm: AttendanceForm = {
      ...defaultForm,
      patientName: 'Novo Paciente',
      painScore: '9',
    };

    act(() => {
      result.current.setForm(newForm);
    });

    expect(result.current.form.patientName).toBe('Novo Paciente');
    expect(result.current.form.painScore).toBe('9');
  });

  /**
   * Test 15: Multiple consecutive updates
   * Each update creates independent snapshot
   */
  it('múltiplas atualizações consecutivas criam snapshots independentes', () => {
    const { result } = renderHook(() =>
      useFormState({ ...defaultForm })
    );

    act(() => {
      result.current.updateForm('patientName', 'João');
      result.current.updateForm('painScore', '7');
      result.current.updateForm('chiefComplaint', 'Dor cervical');
    });

    const stack = result.current.undoStack;
    expect(stack.length).toBe(3);
    expect(stack[0].chiefComplaint).toBe('');
    expect(stack[1].painScore).toBe('');
    expect(stack[2].patientName).toBe('');
  });

  /**
   * Test 16: Undo with empty stack is safe
   * handleUndo on empty stack does nothing
   */
  it('handleUndo em stack vazio não causa erro', () => {
    const { result } = renderHook(() =>
      useFormState({ ...defaultForm })
    );

    const formBefore = result.current.form;

    act(() => {
      result.current.handleUndo();
    });

    expect(result.current.form).toBe(formBefore);
    expect(result.current.canUndo).toBe(false);
  });

  /**
   * Test 17: Redo with empty stack is safe
   * handleRedo on empty stack does nothing
   */
  it('handleRedo em stack vazio não causa erro', () => {
    const { result } = renderHook(() =>
      useFormState({ ...defaultForm })
    );

    const formBefore = result.current.form;

    act(() => {
      result.current.handleRedo();
    });

    expect(result.current.form).toBe(formBefore);
    expect(result.current.canRedo).toBe(false);
  });

  /**
   * Test 18: Manual stack manipulation via setUndoStack/setRedoStack
   */
  it('setUndoStack e setRedoStack permitem manipulação manual', () => {
    const { result } = renderHook(() =>
      useFormState({ ...defaultForm })
    );

    const snapshot: AttendanceForm = {
      ...defaultForm,
      patientName: 'Snapshot',
    };

    act(() => {
      result.current.setUndoStack([snapshot]);
    });

    expect(result.current.undoStack.length).toBe(1);
    expect(result.current.undoStack[0].patientName).toBe('Snapshot');
    expect(result.current.canUndo).toBe(true);
  });

  /**
   * Test 19: Complex field types
   * String fields like examDetails are handled correctly
   */
  it('atualiza campos como examDetails', () => {
    const { result } = renderHook(() =>
      useFormState({ ...defaultForm })
    );

    const examDetailsText = 'Região lombar com limitação de flexão';

    act(() => {
      result.current.updateForm('examDetails', examDetailsText);
    });

    expect(result.current.form.examDetails).toBe(examDetailsText);
    expect(result.current.undoStack[0].examDetails).toBe('');
  });

  /**
   * Test 20: Type safety with updateForm
   * TypeScript ensures only valid fields can be updated
   */
  it('updateForm com campo válido funciona', () => {
    const { result } = renderHook(() =>
      useFormState({ ...defaultForm })
    );

    // This test mainly serves as TypeScript compile-time check
    // But we can still verify runtime behavior
    act(() => {
      result.current.updateForm('patientName', 'Valid');
      result.current.updateForm('painScore', '5');
      result.current.updateForm('examMode', 'normal');
    });

    expect(result.current.form.patientName).toBe('Valid');
    expect(result.current.form.painScore).toBe('5');
    expect(result.current.form.examMode).toBe('normal');
  });
});
