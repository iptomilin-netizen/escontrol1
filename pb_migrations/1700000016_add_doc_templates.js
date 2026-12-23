// Миграция: коллекция doc_templates — Текст договора из вашего DOC
migrate((app) => {

  const c = new Collection({
    name: 'doc_templates',
    type: 'base',
    listRule: '@request.auth.role = "manager"',
    viewRule: '@request.auth.role = "manager"',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'kind', type: 'select', required: true, values: ['mgmt', 'lease', 'act'], maxSelect: 1 },
      { name: 'name', type: 'text', required: true },
      { name: 'body', type: 'text', required: true },
      { name: 'source', type: 'text' },
      { name: 'created', type: 'autodate', onCreate: true },
      { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true }
    ],
    indexes: [
      'CREATE INDEX idx_doc_templates_created ON doc_templates (created)'
    ]
  });
  app.save(c);
  console.log('✅ doc_templates');
}, (app) => {
  try { app.delete(app.findCollectionByNameOrId('doc_templates')); } catch (e) {}
});
