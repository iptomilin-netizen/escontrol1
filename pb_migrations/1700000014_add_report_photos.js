// Миграция: коллекция report_photos — Снимки помещений внутри отчёта
migrate((app) => {
  const ref_photo_reports = app.findCollectionByNameOrId('photo_reports').id;
  const ref_owners = app.findCollectionByNameOrId('owners').id;
  const c = new Collection({
    name: 'report_photos',
    type: 'base',
    listRule: '@request.auth.role = "manager" || report.owner = @request.auth.owner || report.tenant = @request.auth.tenant',
    viewRule: '@request.auth.role = "manager" || report.owner = @request.auth.owner || report.tenant = @request.auth.tenant',
    createRule: '@request.auth.role = "manager" || report.tenant = @request.auth.tenant',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'report', type: 'relation', required: true, collectionId: ref_photo_reports, maxSelect: 1 },
      { name: 'owner', type: 'relation', required: true, collectionId: ref_owners, maxSelect: 1 },
      { name: 'room', type: 'select', required: true, values: ['living', 'kitchen', 'bath', 'hall', 'balcony'], maxSelect: 1 },
      { name: 'image', type: 'file', required: true, maxSelect: 1, maxSize: 5242880, mimeTypes: ['image/jpeg', 'image/png', 'image/webp'], protected: true },
      { name: 'created', type: 'autodate', onCreate: true },
      { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true }
    ],
    indexes: [
      'CREATE INDEX idx_report_photos_created ON report_photos (created)'
    ]
  });
  app.save(c);
  console.log('✅ report_photos');
}, (app) => {
  try { app.delete(app.findCollectionByNameOrId('report_photos')); } catch (e) {}
});
