import { describe, it, expect } from 'vitest';
import {
  normalizeSentence,
  normalizeScaleValue,
  formatDate,
  normalizePatientKey,
} from '../utils/formatters';

describe('normalizeSentence', () => {
  it('adiciona ponto final quando não tem', () => {
    expect(normalizeSentence('Dor lombar crônica')).toBe('Dor lombar crônica.');
  });

  it('mantém ponto final se já termina com ponto', () => {
    expect(normalizeSentence('Dor lombar crônica.')).toBe('Dor lombar crônica.');
  });

  it('mantém dois-pontos se termina com :', () => {
    expect(normalizeSentence('Achados:')).toBe('Achados:');
  });

  it('retorna vazio para string vazia', () => {
    expect(normalizeSentence('')).toBe('');
    expect(normalizeSentence('   ')).toBe('');
  });

  it('faz trim de espaços extras', () => {
    expect(normalizeSentence('  texto com espaços  ')).toBe('texto com espaços.');
  });
});

describe('normalizeScaleValue', () => {
  it('retorna valor numérico entre 0-10', () => {
    expect(normalizeScaleValue('5')).toBe('5');
    expect(normalizeScaleValue('0')).toBe('0');
    expect(normalizeScaleValue('10')).toBe('10');
  });

  it('clampa valor acima de 10', () => {
    expect(normalizeScaleValue('15')).toBe('10');
  });

  it('clampa valor abaixo de 0', () => {
    expect(normalizeScaleValue('-3')).toBe('0');
  });

  it('retorna vazio para input não-numérico', () => {
    expect(normalizeScaleValue('abc')).toBe('');
    expect(normalizeScaleValue('')).toBe('');
    expect(normalizeScaleValue('   ')).toBe('');
  });
});

describe('formatDate', () => {
  it('converte ISO para DD/MM/YYYY', () => {
    expect(formatDate('2026-03-24')).toBe('24/03/2026');
  });

  it('retorna mensagem para data vazia', () => {
    expect(formatDate('')).toBe('Data não informada');
  });

  it('retorna traço para formato inválido', () => {
    expect(formatDate('2026')).toBe('—');
  });
});

describe('normalizePatientKey', () => {
  it('normaliza nome para lowercase com espaço único', () => {
    expect(normalizePatientKey('  João   Silva  ')).toBe('joão silva');
  });

  it('retorna vazio para string vazia', () => {
    expect(normalizePatientKey('')).toBe('');
  });
});
