(function (root) {
    'use strict';

    const cleanText = value => typeof value === 'string' ? value : '';
    const isEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanText(value).trim());

    function normalizeDraft(value) {
        if (!value || value.version !== 1 || !Array.isArray(value.blocks)) return null;
        return {
            version: 1,
            step: Math.max(1, Math.min(5, Math.trunc(Number(value.step) || 1))),
            title: cleanText(value.title),
            client: cleanText(value.client),
            subject: cleanText(value.subject),
            firstLine: cleanText(value.firstLine),
            sender: cleanText(value.sender),
            reply: cleanText(value.reply),
            template: cleanText(value.template),
            templateData: value.templateData && Array.isArray(value.templateData.blocks) ? value.templateData : null,
            recipients: Array.isArray(value.recipients) ? value.recipients.filter(isEmail) : [],
            blocks: value.blocks.filter(block => block && typeof block.type === 'string').slice(0, 100).map(block => ({ ...block, value: cleanText(block.value) }))
        };
    }

    function validationIssues(draft) {
        const issues = [];
        if (!cleanText(draft.title).trim()) issues.push('Preencha o título interno.');
        if (!cleanText(draft.subject).trim()) issues.push('Preencha o assunto do e-mail.');
        if (!draft.recipients?.some(isEmail)) issues.push('Selecione pelo menos um destinatário.');
        if (!draft.template) issues.push('Selecione um template.');
        if (!draft.blocks?.some(block => !['Divisor', 'Espaçamento'].includes(block.type) && (cleanText(block.value).trim() || block.imageUrl))) issues.push('Adicione conteúdo ao release.');
        if (!cleanText(draft.sender).trim()) issues.push('Preencha o nome do remetente.');
        if (cleanText(draft.reply).trim() && !isEmail(draft.reply)) issues.push('Informe um e-mail de resposta válido.');
        return issues;
    }

    function readDraft(storage, key) {
        try { return normalizeDraft(JSON.parse(storage.getItem(key))); } catch { return null; }
    }

    function writeDraft(storage, key, draft) {
        try {
            const normalized = normalizeDraft(draft);
            if (!normalized) return false;
            storage.setItem(key, JSON.stringify(normalized));
            return true;
        } catch { return false; }
    }

    const api = { isEmail, normalizeDraft, validationIssues, readDraft, writeDraft };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.LogosReleaseWorkflow = api;
})(globalThis);
