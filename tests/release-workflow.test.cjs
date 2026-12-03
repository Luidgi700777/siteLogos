const test = require('node:test');
const assert = require('node:assert/strict');
const workflow = require('../release-workflow.js');

const complete = () => ({
    version: 1, step: 5, title: 'Novo release', client: 'Cleiton',
    subject: 'Novidades do varejo', firstLine: 'Confira as novidades',
    sender: 'Assessor', reply: 'assessor@example.com', template: 'Release simples',
    recipients: ['ademilson@example.com'], blocks: [{ type: 'Texto', value: 'Conteúdo da matéria.' }]
});

test('a revisão permite envio apenas quando os dados necessários estão preenchidos', () => {
    assert.deepEqual(workflow.validationIssues(complete()), []);
    const draft = { ...complete(), title: ' ', subject: '', recipients: [] };
    assert.deepEqual(workflow.validationIssues(draft), [
        'Preencha o título interno.', 'Preencha o assunto do e-mail.', 'Selecione pelo menos um destinatário.'
    ]);
});

test('endereços inválidos e conteúdo composto apenas por divisores não passam na revisão', () => {
    const issues = workflow.validationIssues({ ...complete(), reply: 'inválido', recipients: ['email-sem-dominio'], blocks: [{ type: 'Divisor', value: 'Separador' }] });
    assert.ok(issues.includes('Informe um e-mail de resposta válido.'));
    assert.ok(issues.includes('Selecione pelo menos um destinatário.'));
    assert.ok(issues.includes('Adicione conteúdo ao release.'));
});

test('rascunhos incompletos preservam etapa, template, destinatários e ordem dos blocos', () => {
    const data = new Map();
    const storage = { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) };
    const draft = { ...complete(), title: '', subject: '', step: 3, blocks: [{ type: 'Texto', value: 'Primeiro' }, { type: 'Título', value: 'Segundo' }] };
    assert.equal(workflow.writeDraft(storage, 'draft', draft), true);
    assert.deepEqual(workflow.readDraft(storage, 'draft'), { ...draft, templateData: null });
});

test('dados corrompidos ou armazenamento indisponível não derrubam o editor', () => {
    assert.equal(workflow.readDraft({ getItem: () => '{quebrado' }, 'draft'), null);
    assert.equal(workflow.readDraft({ getItem: () => JSON.stringify({ version: 2, blocks: [] }) }, 'draft'), null);
    assert.equal(workflow.writeDraft({ setItem: () => { throw new Error('quota'); } }, 'draft', complete()), false);
});

test('a recuperação limita os blocos e descarta destinatários inválidos', () => {
    const draft = workflow.normalizeDraft({ ...complete(), step: 20, recipients: ['ademilson@example.com', 'inválido'], blocks: Array.from({ length: 120 }, () => ({ type: 'Texto', value: 'Conteúdo' })) });
    assert.equal(draft.step, 5);
    assert.equal(draft.blocks.length, 100);
    assert.deepEqual(draft.recipients, ['ademilson@example.com']);
});
