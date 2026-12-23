// Миграция: коллекция ads — Три рекламных варианта, любой можно скрыть
migrate((app) => {

  const c = new Collection({
    name: 'ads',
    type: 'base',
    listRule: '@request.auth.id != ""',
    viewRule: '@request.auth.id != ""',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'slot', type: 'number', required: true },
      { name: 'enabled', type: 'bool' },
      { name: 'audience', type: 'select', required: true, values: ['both', 'owner', 'tenant'], maxSelect: 1 },
      { name: 'tone', type: 'select', required: true, values: ['blue', 'green', 'amber', 'magenta'], maxSelect: 1 },
      { name: 'title', type: 'text', required: true },
      { name: 'body', type: 'text', required: true },
      { name: 'cta', type: 'text', required: true },
      { name: 'url', type: 'url' },
      { name: 'created', type: 'autodate', onCreate: true },
      { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true }
    ],
    indexes: [
      'CREATE INDEX idx_ads_created ON ads (created)'
    ]
  });
  app.save(c);
  console.log('✅ ads');
}, (app) => {
  try { app.delete(app.findCollectionByNameOrId('ads')); } catch (e) {}
});
