export interface Protocol {
  id: string;
  titulo: string;
  objetivo: string;
  quandoUsar: string;
  quandoEvitar: string;
  passoAPasso: string[];
  alertas: string[];
  relacionados: string[];
}

export const protocolosData: Protocol[] = [
  {
    id: 'lombalgia-aguda',
    titulo: 'Lombalgia Aguda',
    objetivo: 'Manejo da dor aguda de coluna lombar com duração <4 semanas',
    quandoUsar: 'Pacientes com dor aguda em baixas costas, sem sinais de alarme, duração recente',
    quandoEvitar: 'Sinais de cauda equina, infecção ativa, fratura instável, compressão medular',
    passoAPasso: [
      'Avaliação clínica focada: duração, localização, mecanismo de lesão',
      'Investigar red flags: febre, perda de peso, história de câncer, anticoagulação',
      'Exame físico: Lasègue, Fabere, força muscular, sensibilidade',
      'Se estável: orientação analgésica, cinesioterapia, antalgia',
      'Considerar infiltração facetária ou bloqueio se falha de analgesia simples',
      'Encaminhamento para reabilitação é fundamental',
    ],
    alertas: [
      'Déficit neurológico novo = encaminhamento urgente',
      'Febre + dor = investigar infecção/espondilodiscite',
      'Perda de controle esfincteriano = cauda equina até prova contrária',
    ],
    relacionados: ['neuropatica', 'nocioplastica', 'posoperatoria'],
  },
  {
    id: 'lombalgia-cronica',
    titulo: 'Lombalgia Crônica',
    objetivo: 'Manejo de dor de coluna lombar com duração >3 meses',
    quandoUsar: 'Pacientes com dor crônica em coluna, sem resposta a tratamento conservador adequado',
    quandoEvitar: 'Sinais de alarme presentes, instabilidade clínica, não avaliação prévia adequada',
    passoAPasso: [
      'Esclarecimento clínico: é faceta, disco, miofascial ou misto?',
      'Estruturação: Qual o padrão de dor? (axial, radicular, claudicação)',
      'Diagnóstico diferencial: neuropática vs nocioplástica vs miofascial',
      'Analgesia escalonada: primeiro lançar terapia farmacológica otimizada',
      'Se inadequado: bloqueio guiado por imagem (faceta, disco, trigger point)',
      'Reabilitação paralela é essencial para sucesso a longo prazo',
    ],
    alertas: [
      'Cromossoma clínico novo = reavaliação urgente',
      'Resposta inadequada em 4-6 semanas = repensar diagnóstico',
      'Dor radicular progressiva = imagem urgente (RM)',
    ],
    relacionados: ['neuropatica', 'faceta', 'miofascial'],
  },
  {
    id: 'neuropatica',
    titulo: 'Dor Neuropática (DN4 ≥ 4)',
    objetivo: 'Manejo de dor com componente neuropático confirmado por DN4 ou similar',
    quandoUsar: 'Dor com características neuropáticas: queimação, dormência, parestesia, critérios DN4+',
    quandoEvitar: 'Sintomas exclusivamente nociceptivos, sem validação do componente neuropático',
    passoAPasso: [
      'Aplicação rigorosa do DN4 ou similar (LANSS, PainDETECT)',
      'Localização topográfica precisa: dermátomo, distribuição territorial, periférica?',
      'Etiologia: pós-operatória, pós-herpética, diabética, compressiva, idiopática?',
      'Tratamento farmacológico primeiro: pregabalina/gabapentina, ITRCS, opioides se necessário',
      'Se inadequado: bloqueio guiado de nervo específico (periférico > central)',
      'Neurorreabilitação com propriocepção e treino sensório-motor',
    ],
    alertas: [
      'Alodínia severa = cuidado com procedimentos, risco de piora transitória',
      'Hipersensibilidade cutânea = anestesia tópica pré-procedimento essencial',
      'Componente psicológico frequente: avaliação de catastrofismo, ansiedade',
    ],
    relacionados: ['posherpética', 'posoperatoria', 'miofascial'],
  },
  {
    id: 'nocioplastica',
    titulo: 'Dor Nociplástica e Fibromialgia',
    objetivo: 'Manejo de dor generalizada com fenótipo de sensibilização central',
    quandoUsar: 'Dor difusa, polilocal, sem lesão estrutural clara, alteração do limiar doloroso',
    quandoEvitar: 'Procedimentos invasivos devem ser raros; procedimentos devem ser cuidadosos',
    passoAPasso: [
      'Screening de fibromialgia: ACR 2016 (fatigue, cognitivo, sintomas somáticos)',
      'Descartar sobreposição com neuropática ou nociceptiva focal',
      'Núcleo terapêutico: exercício aeróbico regular + educação + psicoterapia',
      'Farmacológico: pregabalina, duloxetina, ITRCS, considerar cannabis se muito selecionado',
      'Reabilitação multidisciplinar é o pilar; procedimentos intervencionistas são adjuvantes',
      'Evitar medicalização excessiva; procedimentos repetidos costumam falhar',
    ],
    alertas: [
      'Risco de iatrogenia: procedimentos frequentes podem aumentar nocebo',
      'Hipersensibilidade generalizada = anestesia local cuidadosa se procedimento necessário',
      'Componente ansioso/depressivo frequente e determinante',
    ],
    relacionados: ['neuropatica', 'posoperatoria'],
  },
  {
    id: 'cefaleia-cronica',
    titulo: 'Cefaleia Crônica',
    objetivo: 'Manejo de cefaleia com frequência ≥15 dias/mês por ≥3 meses',
    quandoUsar: 'Cefaleia crônica refratária a tratamento farmacológico adequado',
    quandoEvitar: 'Cefaleia secundária não esclarecida, tumor SNC, hipertensão intracraniana idiopática',
    passoAPasso: [
      'Tipagem: migrânea, tensional, de novo, ou por uso excessivo de medicação (MOH)?',
      'Se migrânea: considerar anticorpo monoclonal anti-CGRP (primeira linha)',
      'Se tensional: buscar trigger, melhorar biomecânica cervical e postural',
      'Bloqueio de occipital maior bilateral se cefaleia occipital/vértex',
      'Bloqueio de supraescapular se cervicogênica',
      'Trigger point em trapézio/elevador se componente miofascial coexiste',
    ],
    alertas: [
      'Mudança de padrão = RM urgente para descartar secundária',
      'Confundir com somatização: avaliação psicossocial integral',
      'Rebound por triptan/opioide: suspender gradualmente sempre',
    ],
    relacionados: ['miofascial', 'supraescapular'],
  },
  {
    id: 'posoperatoria',
    titulo: 'Dor Pós-Operatória Persistente (PPOP)',
    objetivo: 'Manejo de dor que persiste >2-3 meses após procedimento cirúrgico',
    quandoUsar: 'Pacientes com dor crônica iniciada ou agravada por procedimento cirúrgico',
    quandoEvitar: 'Complicação cirúrgica aguda não resolvida, infecção ativa, instabilidade',
    passoAPasso: [
      'Estadiamento: componente nociceptivo, neuropático, psicológico, inflamatório?',
      'Investigar: há complicação cirúrgica? Hematoma? Aderência? Aracnoidite?',
      'Diagnóstico diferencial de estruturas: nervo preso, fasceíte, cicatriz retraída',
      'Se neuropática: bloqueio guiado do nervo afetado (ex: inguinal, fêmoro-cutâneo)',
      'Se nociceptiva: bloqueio facetário (pós-laminectomia), epidural, faceta acesso regional',
      'Reabilitação funcional paralela sempre; psicologia se catastrofismo/depressão',
    ],
    alertas: [
      'Cicatriz retratil ou aderência = hidrodissecção e liberação cuidadosa',
      'Risco de CRPS se há edema, hiperemia, sudorese alterada: tratar agressivamente',
      'Procedimento prévio pode falhar: diversificar a abordagem',
    ],
    relacionados: ['neuropatica', 'nocioplastica', 'miofascial'],
  },
];
