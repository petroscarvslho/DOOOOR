import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useFeedback } from '../hooks/useFeedback';

describe('useFeedback', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('Initialization', () => {
    it('initializes all feedback messages as empty strings', () => {
      const { result } = renderHook(() => useFeedback());

      expect(result.current.copyFeedback).toBe('');
      expect(result.current.patientFeedback).toBe('');
      expect(result.current.historyFeedback).toBe('');
      expect(result.current.backupFeedback).toBe('');
      expect(result.current.templateFeedback).toBe('');
      expect(result.current.storageFeedback).toBe('');
    });

    it('provides setter functions for all feedback types', () => {
      const { result } = renderHook(() => useFeedback());

      expect(typeof result.current.setCopyFeedback).toBe('function');
      expect(typeof result.current.setPatientFeedback).toBe('function');
      expect(typeof result.current.setHistoryFeedback).toBe('function');
      expect(typeof result.current.setBackupFeedback).toBe('function');
      expect(typeof result.current.setTemplateFeedback).toBe('function');
      expect(typeof result.current.setStorageFeedback).toBe('function');
    });
  });

  describe('copyFeedback auto-dismiss (2000ms)', () => {
    it('sets and clears copyFeedback after 2000ms', () => {
      const { result } = renderHook(() => useFeedback());

      act(() => {
        result.current.setCopyFeedback('Copiado!');
      });

      expect(result.current.copyFeedback).toBe('Copiado!');

      act(() => {
        vi.advanceTimersByTime(2000);
      });

      expect(result.current.copyFeedback).toBe('');
    });

    it('clears before 2000ms have passed', () => {
      const { result } = renderHook(() => useFeedback());

      act(() => {
        result.current.setCopyFeedback('Copiado!');
      });

      expect(result.current.copyFeedback).toBe('Copiado!');

      act(() => {
        vi.advanceTimersByTime(1999);
      });

      expect(result.current.copyFeedback).toBe('Copiado!');

      act(() => {
        vi.advanceTimersByTime(1);
      });

      expect(result.current.copyFeedback).toBe('');
    });

    it('does not schedule timer when setting empty string', () => {
      const { result } = renderHook(() => useFeedback());

      act(() => {
        result.current.setCopyFeedback('');
      });

      act(() => {
        vi.advanceTimersByTime(2000);
      });

      expect(result.current.copyFeedback).toBe('');
    });
  });

  describe('patientFeedback auto-dismiss (2200ms)', () => {
    it('sets and clears patientFeedback after 2200ms', () => {
      const { result } = renderHook(() => useFeedback());

      act(() => {
        result.current.setPatientFeedback('Paciente salvo!');
      });

      expect(result.current.patientFeedback).toBe('Paciente salvo!');

      act(() => {
        vi.advanceTimersByTime(2200);
      });

      expect(result.current.patientFeedback).toBe('');
    });

    it('persists before 2200ms', () => {
      const { result } = renderHook(() => useFeedback());

      act(() => {
        result.current.setPatientFeedback('Paciente salvo!');
      });

      act(() => {
        vi.advanceTimersByTime(2199);
      });

      expect(result.current.patientFeedback).toBe('Paciente salvo!');

      act(() => {
        vi.advanceTimersByTime(1);
      });

      expect(result.current.patientFeedback).toBe('');
    });

    it('does not schedule timer when setting empty string', () => {
      const { result } = renderHook(() => useFeedback());

      act(() => {
        result.current.setPatientFeedback('');
      });

      act(() => {
        vi.advanceTimersByTime(2200);
      });

      expect(result.current.patientFeedback).toBe('');
    });
  });

  describe('historyFeedback auto-dismiss (2200ms)', () => {
    it('sets and clears historyFeedback after 2200ms', () => {
      const { result } = renderHook(() => useFeedback());

      act(() => {
        result.current.setHistoryFeedback('Histórico salvo!');
      });

      expect(result.current.historyFeedback).toBe('Histórico salvo!');

      act(() => {
        vi.advanceTimersByTime(2200);
      });

      expect(result.current.historyFeedback).toBe('');
    });

    it('persists before 2200ms', () => {
      const { result } = renderHook(() => useFeedback());

      act(() => {
        result.current.setHistoryFeedback('Histórico salvo!');
      });

      act(() => {
        vi.advanceTimersByTime(2199);
      });

      expect(result.current.historyFeedback).toBe('Histórico salvo!');

      act(() => {
        vi.advanceTimersByTime(1);
      });

      expect(result.current.historyFeedback).toBe('');
    });

    it('does not schedule timer when setting empty string', () => {
      const { result } = renderHook(() => useFeedback());

      act(() => {
        result.current.setHistoryFeedback('');
      });

      act(() => {
        vi.advanceTimersByTime(2200);
      });

      expect(result.current.historyFeedback).toBe('');
    });
  });

  describe('backupFeedback auto-dismiss (2200ms)', () => {
    it('sets and clears backupFeedback after 2200ms', () => {
      const { result } = renderHook(() => useFeedback());

      act(() => {
        result.current.setBackupFeedback('Backup realizado!');
      });

      expect(result.current.backupFeedback).toBe('Backup realizado!');

      act(() => {
        vi.advanceTimersByTime(2200);
      });

      expect(result.current.backupFeedback).toBe('');
    });

    it('persists before 2200ms', () => {
      const { result } = renderHook(() => useFeedback());

      act(() => {
        result.current.setBackupFeedback('Backup realizado!');
      });

      act(() => {
        vi.advanceTimersByTime(2199);
      });

      expect(result.current.backupFeedback).toBe('Backup realizado!');

      act(() => {
        vi.advanceTimersByTime(1);
      });

      expect(result.current.backupFeedback).toBe('');
    });

    it('does not schedule timer when setting empty string', () => {
      const { result } = renderHook(() => useFeedback());

      act(() => {
        result.current.setBackupFeedback('');
      });

      act(() => {
        vi.advanceTimersByTime(2200);
      });

      expect(result.current.backupFeedback).toBe('');
    });
  });

  describe('templateFeedback auto-dismiss (2200ms)', () => {
    it('sets and clears templateFeedback after 2200ms', () => {
      const { result } = renderHook(() => useFeedback());

      act(() => {
        result.current.setTemplateFeedback('Template salvo!');
      });

      expect(result.current.templateFeedback).toBe('Template salvo!');

      act(() => {
        vi.advanceTimersByTime(2200);
      });

      expect(result.current.templateFeedback).toBe('');
    });

    it('persists before 2200ms', () => {
      const { result } = renderHook(() => useFeedback());

      act(() => {
        result.current.setTemplateFeedback('Template salvo!');
      });

      act(() => {
        vi.advanceTimersByTime(2199);
      });

      expect(result.current.templateFeedback).toBe('Template salvo!');

      act(() => {
        vi.advanceTimersByTime(1);
      });

      expect(result.current.templateFeedback).toBe('');
    });

    it('does not schedule timer when setting empty string', () => {
      const { result } = renderHook(() => useFeedback());

      act(() => {
        result.current.setTemplateFeedback('');
      });

      act(() => {
        vi.advanceTimersByTime(2200);
      });

      expect(result.current.templateFeedback).toBe('');
    });
  });

  describe('storageFeedback (NO auto-dismiss)', () => {
    it('persists without auto-dismiss regardless of time passage', () => {
      const { result } = renderHook(() => useFeedback());

      act(() => {
        result.current.setStorageFeedback('Salvando no storage...');
      });

      expect(result.current.storageFeedback).toBe('Salvando no storage...');

      act(() => {
        vi.advanceTimersByTime(5000);
      });

      expect(result.current.storageFeedback).toBe('Salvando no storage...');

      act(() => {
        vi.advanceTimersByTime(10000);
      });

      expect(result.current.storageFeedback).toBe('Salvando no storage...');
    });

    it('remains set until explicitly cleared by calling setter with empty string', () => {
      const { result } = renderHook(() => useFeedback());

      act(() => {
        result.current.setStorageFeedback('Error salvando...');
      });

      expect(result.current.storageFeedback).toBe('Error salvando...');

      act(() => {
        vi.advanceTimersByTime(10000);
      });

      expect(result.current.storageFeedback).toBe('Error salvando...');

      act(() => {
        result.current.setStorageFeedback('');
      });

      expect(result.current.storageFeedback).toBe('');
    });
  });

  describe('Timer reset behavior', () => {
    it('resets copyFeedback timer when message is replaced before dismissal', () => {
      const { result } = renderHook(() => useFeedback());

      act(() => {
        result.current.setCopyFeedback('Mensagem A');
      });

      expect(result.current.copyFeedback).toBe('Mensagem A');

      act(() => {
        vi.advanceTimersByTime(1000);
      });

      expect(result.current.copyFeedback).toBe('Mensagem A');

      act(() => {
        result.current.setCopyFeedback('Mensagem B');
      });

      expect(result.current.copyFeedback).toBe('Mensagem B');

      act(() => {
        vi.advanceTimersByTime(2000);
      });

      expect(result.current.copyFeedback).toBe('');
    });

    it('resets patientFeedback timer when message is replaced before dismissal', () => {
      const { result } = renderHook(() => useFeedback());

      act(() => {
        result.current.setPatientFeedback('Mensagem A');
      });

      expect(result.current.patientFeedback).toBe('Mensagem A');

      act(() => {
        vi.advanceTimersByTime(1100);
      });

      expect(result.current.patientFeedback).toBe('Mensagem A');

      act(() => {
        result.current.setPatientFeedback('Mensagem B');
      });

      expect(result.current.patientFeedback).toBe('Mensagem B');

      act(() => {
        vi.advanceTimersByTime(2200);
      });

      expect(result.current.patientFeedback).toBe('');
    });

    it('handles setting new feedback shortly after previous dismissal', () => {
      const { result } = renderHook(() => useFeedback());

      act(() => {
        result.current.setCopyFeedback('Primeira mensagem');
      });

      act(() => {
        vi.advanceTimersByTime(2000);
      });

      expect(result.current.copyFeedback).toBe('');

      act(() => {
        result.current.setCopyFeedback('Segunda mensagem');
      });

      expect(result.current.copyFeedback).toBe('Segunda mensagem');

      act(() => {
        vi.advanceTimersByTime(2000);
      });

      expect(result.current.copyFeedback).toBe('');
    });
  });

  describe('Multiple feedback types independence', () => {
    it('does not interfere when multiple feedback types are set simultaneously', () => {
      const { result } = renderHook(() => useFeedback());

      act(() => {
        result.current.setCopyFeedback('Copiado!');
        result.current.setPatientFeedback('Paciente salvo!');
        result.current.setHistoryFeedback('Histórico salvo!');
        result.current.setBackupFeedback('Backup realizado!');
        result.current.setTemplateFeedback('Template salvo!');
        result.current.setStorageFeedback('Storage pendente...');
      });

      expect(result.current.copyFeedback).toBe('Copiado!');
      expect(result.current.patientFeedback).toBe('Paciente salvo!');
      expect(result.current.historyFeedback).toBe('Histórico salvo!');
      expect(result.current.backupFeedback).toBe('Backup realizado!');
      expect(result.current.templateFeedback).toBe('Template salvo!');
      expect(result.current.storageFeedback).toBe('Storage pendente...');

      act(() => {
        vi.advanceTimersByTime(2000);
      });

      expect(result.current.copyFeedback).toBe('');
      expect(result.current.patientFeedback).toBe('Paciente salvo!');
      expect(result.current.historyFeedback).toBe('Histórico salvo!');
      expect(result.current.backupFeedback).toBe('Backup realizado!');
      expect(result.current.templateFeedback).toBe('Template salvo!');
      expect(result.current.storageFeedback).toBe('Storage pendente...');

      act(() => {
        vi.advanceTimersByTime(200);
      });

      expect(result.current.copyFeedback).toBe('');
      expect(result.current.patientFeedback).toBe('');
      expect(result.current.historyFeedback).toBe('');
      expect(result.current.backupFeedback).toBe('');
      expect(result.current.templateFeedback).toBe('');
      expect(result.current.storageFeedback).toBe('Storage pendente...');
    });
  });

  describe('Edge cases', () => {
    it('handles rapid consecutive updates to the same feedback', () => {
      const { result } = renderHook(() => useFeedback());

      act(() => {
        result.current.setCopyFeedback('Update 1');
        result.current.setCopyFeedback('Update 2');
        result.current.setCopyFeedback('Update 3');
      });

      expect(result.current.copyFeedback).toBe('Update 3');

      act(() => {
        vi.advanceTimersByTime(2000);
      });

      expect(result.current.copyFeedback).toBe('');
    });

    it('does not clear feedback if it is set to empty string and timer is still running', () => {
      const { result } = renderHook(() => useFeedback());

      act(() => {
        result.current.setCopyFeedback('Message');
      });

      expect(result.current.copyFeedback).toBe('Message');

      act(() => {
        vi.advanceTimersByTime(1000);
      });

      expect(result.current.copyFeedback).toBe('Message');

      act(() => {
        result.current.setCopyFeedback('');
      });

      expect(result.current.copyFeedback).toBe('');

      act(() => {
        vi.advanceTimersByTime(1000);
      });

      expect(result.current.copyFeedback).toBe('');
    });

    it('cleans up timers on unmount', () => {
      const { result, unmount } = renderHook(() => useFeedback());

      act(() => {
        result.current.setCopyFeedback('Message');
      });

      expect(result.current.copyFeedback).toBe('Message');

      unmount();

      act(() => {
        vi.advanceTimersByTime(2000);
      });
    });
  });
});
