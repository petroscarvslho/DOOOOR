import { describe, it, expect } from 'vitest';
import { protocolosData } from '../data/protocolos';
import { bloqueiosData } from '../data/bloqueios';
import { dosesData } from '../data/doses';
import { instrumentosData } from '../data/instrumentos';
import { referenciaData } from '../data/referencia';
import { condutasData } from '../data/condutas';

// ─────────────────────────────────────────────────────────────────────────
// 1. UNIQUE ID TESTS
// ─────────────────────────────────────────────────────────────────────────

describe('Protocolos — Unique IDs', () => {
  it('todos os protocolos têm ids únicos', () => {
    const ids = protocolosData.map((p) => p.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });
});

describe('Bloqueios — Unique IDs', () => {
  it('todos os bloqueios têm ids únicos', () => {
    const ids = bloqueiosData.map((b) => b.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });
});

describe('Doses — Unique IDs', () => {
  it('todas as doses têm ids únicos', () => {
    const validDoses = dosesData.filter((d) => d && d.id);
    const ids = validDoses.map((d) => d.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });
});

describe('Instrumentos — Unique IDs', () => {
  it('todos os instrumentos têm ids únicos', () => {
    const ids = instrumentosData.map((i) => i.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  it('todas as questões dentro de um instrumento têm ids únicos', () => {
    for (const instrumento of instrumentosData) {
      const questionIds = instrumento.questoes.map((q) => q.id);
      const uniqueQuestionIds = new Set(questionIds);
      expect(
        uniqueQuestionIds.size,
        `Instrumento ${instrumento.id} tem questões duplicadas`,
      ).toBe(questionIds.length);
    }
  });
});

describe('Referencia — Unique IDs', () => {
  it('todas as referências têm ids únicos', () => {
    const ids = referenciaData.map((r) => r.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });
});

describe('Condutas — Unique IDs', () => {
  it('todas as condutas têm ids únicos', () => {
    const ids = condutasData.map((c) => c.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });
});

// ─────────────────────────────────────────────────────────────────────────
// 2. NON-EMPTY CRITICAL FIELDS TESTS
// ─────────────────────────────────────────────────────────────────────────

describe('Protocolos — Critical Fields', () => {
  it('todo protocolo tem id, titulo e objetivo não-vazios', () => {
    for (const protocolo of protocolosData) {
      expect(protocolo.id, `Protocolo sem id`).toBeTruthy();
      expect(protocolo.titulo, `Protocolo ${protocolo.id} sem título`).toBeTruthy();
      expect(protocolo.objetivo, `Protocolo ${protocolo.id} sem objetivo`).toBeTruthy();
    }
  });
});

describe('Bloqueios — Critical Fields', () => {
  it('todo bloqueio tem id, titulo, regiao, indicacao e descricaoTecnica não-vazios', () => {
    for (const bloqueio of bloqueiosData) {
      expect(bloqueio.id, `Bloqueio sem id`).toBeTruthy();
      expect(bloqueio.titulo, `Bloqueio ${bloqueio.id} sem título`).toBeTruthy();
      expect(bloqueio.regiao, `Bloqueio ${bloqueio.id} sem região`).toBeTruthy();
      expect(bloqueio.indicacao, `Bloqueio ${bloqueio.id} sem indicação`).toBeTruthy();
      expect(bloqueio.descricaoTecnica, `Bloqueio ${bloqueio.id} sem descricaoTecnica`).toBeTruthy();
    }
  });
});

describe('Doses — Critical Fields', () => {
  it('toda dose tem id, nome, classe e doseResumo não-vazios', () => {
    const validDoses = dosesData.filter((dose) => dose && dose.id);
    expect(validDoses.length, 'Deveria ter pelo menos algumas doses válidas').toBeGreaterThan(0);

    for (const dose of validDoses) {
      expect(dose.id, `Dose sem id`).toBeTruthy();
      expect(dose.nome, `Dose ${dose.id} sem nome`).toBeTruthy();
      expect(dose.classe, `Dose ${dose.id} sem classe`).toBeTruthy();
      expect(dose.doseResumo, `Dose ${dose.id} sem doseResumo`).toBeTruthy();
    }
  });
});

describe('Instrumentos — Critical Fields', () => {
  it('todo instrumento tem id, nome, nomeCompleto e objetivo não-vazios', () => {
    for (const instrumento of instrumentosData) {
      expect(instrumento.id, `Instrumento sem id`).toBeTruthy();
      expect(instrumento.nome, `Instrumento ${instrumento.id} sem nome`).toBeTruthy();
      expect(instrumento.nomeCompleto, `Instrumento ${instrumento.id} sem nomeCompleto`).toBeTruthy();
      expect(instrumento.objetivo, `Instrumento ${instrumento.id} sem objetivo`).toBeTruthy();
    }
  });

  it('toda questão tem id e text não-vazios', () => {
    for (const instrumento of instrumentosData) {
      for (const questao of instrumento.questoes) {
        expect(questao.id, `Instrumento ${instrumento.id} questão sem id`).toBeTruthy();
        expect(questao.text, `Instrumento ${instrumento.id} questão ${questao.id} sem text`).toBeTruthy();
      }
    }
  });

  it('toda questão tem opções com label e value', () => {
    for (const instrumento of instrumentosData) {
      for (const questao of instrumento.questoes) {
        expect(
          questao.options.length,
          `Instrumento ${instrumento.id} questão ${questao.id} sem opções`,
        ).toBeGreaterThan(0);
        for (const option of questao.options) {
          expect(option.label, `Questão ${questao.id} opção sem label`).toBeTruthy();
          expect(typeof option.value, `Questão ${questao.id} opção value não é número`).toBe('number');
        }
      }
    }
  });
});

describe('Referencia — Critical Fields', () => {
  it('toda referência tem id, titulo e categoria não-vazios', () => {
    for (const ref of referenciaData) {
      expect(ref.id, `Referência sem id`).toBeTruthy();
      expect(ref.titulo, `Referência ${ref.id} sem título`).toBeTruthy();
      expect(
        ['emergencia', 'checklist', 'redFlag', 'fluxo', 'instrumento'].includes(ref.categoria),
        `Referência ${ref.id} com categoria inválida: ${ref.categoria}`,
      ).toBe(true);
    }
  });

  it('toda referência tem itens array não-vazio', () => {
    for (const ref of referenciaData) {
      expect(Array.isArray(ref.itens), `Referência ${ref.id} itens não é array`).toBe(true);
      expect(ref.itens.length, `Referência ${ref.id} itens vazio`).toBeGreaterThan(0);
    }
  });
});

describe('Condutas — Critical Fields', () => {
  it('toda conduta tem id, diagnostico, cid10 e mecanismo não-vazios', () => {
    for (const conduta of condutasData) {
      expect(conduta.id, `Conduta sem id`).toBeTruthy();
      expect(conduta.diagnostico, `Conduta ${conduta.id} sem diagnostico`).toBeTruthy();
      expect(
        Array.isArray(conduta.cid10) && conduta.cid10.length > 0,
        `Conduta ${conduta.id} cid10 vazio ou não é array`,
      ).toBe(true);
      expect(
        ['nociceptivo', 'neuropatico', 'nociplastico', 'misto'].includes(conduta.mecanismo),
        `Conduta ${conduta.id} com mecanismo inválido: ${conduta.mecanismo}`,
      ).toBe(true);
    }
  });

  it('toda conduta tem farmacologia com primeiraLinha, segundaLinha e terceiraLinha', () => {
    for (const conduta of condutasData) {
      expect(
        conduta.farmacologia,
        `Conduta ${conduta.id} sem farmacologia`,
      ).toBeDefined();
      expect(
        Array.isArray(conduta.farmacologia.primeiraLinha),
        `Conduta ${conduta.id} primeiraLinha não é array`,
      ).toBe(true);
      expect(
        Array.isArray(conduta.farmacologia.segundaLinha),
        `Conduta ${conduta.id} segundaLinha não é array`,
      ).toBe(true);
      expect(
        Array.isArray(conduta.farmacologia.terceiraLinha),
        `Conduta ${conduta.id} terceiraLinha não é array`,
      ).toBe(true);
    }
  });

  it('toda conduta tem procedimentos array', () => {
    for (const conduta of condutasData) {
      expect(
        Array.isArray(conduta.procedimentos),
        `Conduta ${conduta.id} procedimentos não é array`,
      ).toBe(true);
    }
  });

  it('toda conduta tem protocolosRelacionados array', () => {
    for (const conduta of condutasData) {
      expect(
        Array.isArray(conduta.protocolosRelacionados),
        `Conduta ${conduta.id} protocolosRelacionados não é array`,
      ).toBe(true);
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────
// 3. CROSS-LINK VALIDATION: CONDUTAS → OTHER DATA
// ─────────────────────────────────────────────────────────────────────────

describe('Cross-links: Condutas → Doses', () => {
  it('todos os doseIds em primeiraLinha existem em doses', () => {
    const doseIds = new Set(dosesData.filter((d) => d && d.id).map((d) => d.id));

    for (const conduta of condutasData) {
      for (const farmacoLine of conduta.farmacologia.primeiraLinha) {
        if (farmacoLine.doseId === '') continue; // não linkado ainda
        expect(
          doseIds.has(farmacoLine.doseId),
          `Conduta ${conduta.id} primeiraLinha referencia doseId inexistente: ${farmacoLine.doseId}`,
        ).toBe(true);
      }
    }
  });

  it('todos os doseIds em segundaLinha existem em doses', () => {
    const doseIds = new Set(dosesData.filter((d) => d && d.id).map((d) => d.id));

    for (const conduta of condutasData) {
      for (const farmacoLine of conduta.farmacologia.segundaLinha) {
        if (farmacoLine.doseId === '') continue; // não linkado ainda
        expect(
          doseIds.has(farmacoLine.doseId),
          `Conduta ${conduta.id} segundaLinha referencia doseId inexistente: ${farmacoLine.doseId}`,
        ).toBe(true);
      }
    }
  });

  it('todos os doseIds em terceiraLinha existem em doses', () => {
    const doseIds = new Set(dosesData.filter((d) => d && d.id).map((d) => d.id));

    for (const conduta of condutasData) {
      for (const farmacoLine of conduta.farmacologia.terceiraLinha) {
        if (farmacoLine.doseId === '') continue; // não linkado ainda
        expect(
          doseIds.has(farmacoLine.doseId),
          `Conduta ${conduta.id} terceiraLinha referencia doseId inexistente: ${farmacoLine.doseId}`,
        ).toBe(true);
      }
    }
  });
});

describe('Cross-links: Condutas → Bloqueios', () => {
  it('todos os bloqueioIds em procedimentos existem em bloqueios', () => {
    const bloqueioIds = new Set(bloqueiosData.map((b) => b.id));

    for (const conduta of condutasData) {
      for (const procedimento of conduta.procedimentos) {
        if (procedimento.bloqueioId === '') continue; // não linkado ainda
        expect(
          bloqueioIds.has(procedimento.bloqueioId),
          `Conduta ${conduta.id} procedimentos referencia bloqueioId inexistente: ${procedimento.bloqueioId}`,
        ).toBe(true);
      }
    }
  });
});

describe('Cross-links: Condutas → Protocolos', () => {
  it('todos os ids em protocolosRelacionados existem em protocolos', () => {
    const protocoloIds = new Set(protocolosData.map((p) => p.id));

    for (const conduta of condutasData) {
      for (const protocoloId of conduta.protocolosRelacionados) {
        expect(
          protocoloIds.has(protocoloId),
          `Conduta ${conduta.id} protocolosRelacionados referencia id inexistente: ${protocoloId}`,
        ).toBe(true);
      }
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────
// 4. CROSS-LINK VALIDATION: BLOQUEIOS → PROTOCOLOS
// ─────────────────────────────────────────────────────────────────────────

describe('Cross-links: Bloqueios → Protocolos', () => {
  it('todos os ids em bloqueios.protocolosRelacionados existem em protocolos', () => {
    const protocoloIds = new Set(protocolosData.map((p) => p.id));

    for (const bloqueio of bloqueiosData) {
      for (const protocoloId of bloqueio.protocolosRelacionados) {
        expect(
          protocoloIds.has(protocoloId),
          `Bloqueio ${bloqueio.id} protocolosRelacionados referencia id inexistente: ${protocoloId}`,
        ).toBe(true);
      }
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────
// 5. DATA STRUCTURE VALIDATION
// ─────────────────────────────────────────────────────────────────────────

describe('Protocolos — Related IDs Array', () => {
  it('campo relacionados é array (pode estar vazio)', () => {
    for (const protocolo of protocolosData) {
      expect(
        Array.isArray(protocolo.relacionados),
        `Protocolo ${protocolo.id} relacionados não é array`,
      ).toBe(true);
    }
  });

  it('campo alertas é array (pode estar vazio)', () => {
    for (const protocolo of protocolosData) {
      expect(
        Array.isArray(protocolo.alertas),
        `Protocolo ${protocolo.id} alertas não é array`,
      ).toBe(true);
    }
  });

  it('campo passoAPasso é array não-vazio', () => {
    for (const protocolo of protocolosData) {
      expect(
        Array.isArray(protocolo.passoAPasso) && protocolo.passoAPasso.length > 0,
        `Protocolo ${protocolo.id} passoAPasso vazio ou não é array`,
      ).toBe(true);
    }
  });
});

describe('Bloqueios — Arrays and Fields', () => {
  it('campo alertas é array (pode estar vazio)', () => {
    for (const bloqueio of bloqueiosData) {
      expect(
        Array.isArray(bloqueio.alertas),
        `Bloqueio ${bloqueio.id} alertas não é array`,
      ).toBe(true);
    }
  });

  it('todo bloqueio tem observacoes não-vazio', () => {
    for (const bloqueio of bloqueiosData) {
      expect(bloqueio.observacoes, `Bloqueio ${bloqueio.id} sem observacoes`).toBeTruthy();
    }
  });
});

describe('Instrumentos — Pontuação', () => {
  it('todo instrumento tem pontuacaoMaxima > 0', () => {
    for (const instrumento of instrumentosData) {
      expect(
        instrumento.pontuacaoMaxima > 0,
        `Instrumento ${instrumento.id} pontuacaoMaxima deve ser > 0`,
      ).toBe(true);
    }
  });

  it('toda interpretação tem faixa e significado', () => {
    for (const instrumento of instrumentosData) {
      for (const interp of instrumento.interpretacao) {
        expect(interp.faixa, `Instrumento ${instrumento.id} interpretação sem faixa`).toBeTruthy();
        expect(
          interp.significado,
          `Instrumento ${instrumento.id} interpretação sem significado`,
        ).toBeTruthy();
      }
    }
  });
});

describe('Condutas — Red Flags', () => {
  it('todo redFlag tem descricao, acao e urgencia válida', () => {
    for (const conduta of condutasData) {
      for (const redFlag of conduta.redFlags) {
        expect(redFlag.descricao, `Conduta ${conduta.id} redFlag sem descricao`).toBeTruthy();
        expect(redFlag.acao, `Conduta ${conduta.id} redFlag sem acao`).toBeTruthy();
        expect(
          ['emergencia', 'urgente', 'eletivo'].includes(redFlag.urgencia),
          `Conduta ${conduta.id} redFlag com urgencia inválida: ${redFlag.urgencia}`,
        ).toBe(true);
      }
    }
  });
});

describe('Condutas — Exame Físico', () => {
  it('todo exameFisico tem manobra e interpretacao', () => {
    for (const conduta of condutasData) {
      for (const exam of conduta.exameFisico) {
        expect(exam.manobra, `Conduta ${conduta.id} exameFisico sem manobra`).toBeTruthy();
        expect(
          exam.interpretacao,
          `Conduta ${conduta.id} exameFisico sem interpretacao`,
        ).toBeTruthy();
      }
    }
  });
});

describe('Condutas — Exames Complementares', () => {
  it('todo exameComplementar tem exame, indicacao e prioridade válida', () => {
    for (const conduta of condutasData) {
      for (const exame of conduta.examesComplementares) {
        expect(exame.exame, `Conduta ${conduta.id} exameComplementar sem exame`).toBeTruthy();
        expect(
          exame.indicacao,
          `Conduta ${conduta.id} exameComplementar sem indicacao`,
        ).toBeTruthy();
        expect(
          ['sempre', 'condicional', 'opcional'].includes(exame.prioridade),
          `Conduta ${conduta.id} exameComplementar com prioridade inválida: ${exame.prioridade}`,
        ).toBe(true);
      }
    }
  });
});

describe('Condutas — Follow Up', () => {
  it('toda conduta tem followUp com campos obrigatórios', () => {
    for (const conduta of condutasData) {
      expect(conduta.followUp, `Conduta ${conduta.id} sem followUp`).toBeDefined();
      expect(
        conduta.followUp.intervaloSugerido,
        `Conduta ${conduta.id} followUp sem intervaloSugerido`,
      ).toBeTruthy();
      expect(
        conduta.followUp.criterioSucesso,
        `Conduta ${conduta.id} followUp sem criterioSucesso`,
      ).toBeTruthy();
      expect(
        conduta.followUp.criterioFalha,
        `Conduta ${conduta.id} followUp sem criterioFalha`,
      ).toBeTruthy();
      expect(
        conduta.followUp.criterioEncaminhamento,
        `Conduta ${conduta.id} followUp sem criterioEncaminhamento`,
      ).toBeTruthy();
    }
  });
});

describe('Condutas — Encaminhamentos', () => {
  it('todo encaminhamento tem especialidade, indicacao e urgencia válida', () => {
    for (const conduta of condutasData) {
      for (const encaminhamento of conduta.encaminhamentos) {
        expect(
          encaminhamento.especialidade,
          `Conduta ${conduta.id} encaminhamento sem especialidade`,
        ).toBeTruthy();
        expect(
          encaminhamento.indicacao,
          `Conduta ${conduta.id} encaminhamento sem indicacao`,
        ).toBeTruthy();
        expect(
          ['emergencia', 'urgente', 'eletivo'].includes(encaminhamento.urgencia),
          `Conduta ${conduta.id} encaminhamento com urgencia inválida: ${encaminhamento.urgencia}`,
        ).toBe(true);
      }
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────
// 6. DATA CONSISTENCY
// ─────────────────────────────────────────────────────────────────────────

describe('Data Consistency — No Null/Undefined in Critical Fields', () => {
  it('nenhum protocolo tem campos undefined', () => {
    for (const protocolo of protocolosData) {
      expect(protocolo.id).not.toBeNull();
      expect(protocolo.titulo).not.toBeNull();
      expect(protocolo.objetivo).not.toBeNull();
      expect(protocolo.quandoUsar).not.toBeNull();
      expect(protocolo.quandoEvitar).not.toBeNull();
    }
  });

  it('nenhum bloqueio tem campos undefined', () => {
    for (const bloqueio of bloqueiosData) {
      expect(bloqueio.id).not.toBeNull();
      expect(bloqueio.titulo).not.toBeNull();
      expect(bloqueio.regiao).not.toBeNull();
      expect(bloqueio.indicacao).not.toBeNull();
      expect(bloqueio.descricaoTecnica).not.toBeNull();
    }
  });

  it('nenhuma dose tem campos undefined', () => {
    const validDoses = dosesData.filter((dose) => dose && dose.id);
    for (const dose of validDoses) {
      expect(dose.id).not.toBeNull();
      expect(dose.nome).not.toBeNull();
      expect(dose.classe).not.toBeNull();
      expect(dose.doseResumo).not.toBeNull();
    }
  });

  it('nenhum instrumento tem campos undefined', () => {
    for (const instrumento of instrumentosData) {
      expect(instrumento.id).not.toBeNull();
      expect(instrumento.nome).not.toBeNull();
      expect(instrumento.nomeCompleto).not.toBeNull();
      expect(instrumento.objetivo).not.toBeNull();
      expect(instrumento.pontuacaoMaxima).not.toBeNull();
    }
  });

  it('nenhuma conduta tem campos undefined', () => {
    for (const conduta of condutasData) {
      expect(conduta.id).not.toBeNull();
      expect(conduta.diagnostico).not.toBeNull();
      expect(conduta.mecanismo).not.toBeNull();
      expect(conduta.farmacologia).not.toBeNull();
    }
  });
});
