// Миграция 001: Создание базовых коллекций
// owners, tenants, objects

module.exports = {
  up: async (db) => {
    // Коллекция owners
    await db.collection('owners').create({
      name: 'owners',
      type: 'base',
      schema: [
        { name: 'full_name', type: 'text', required: true },
        { name: 'phone', type: 'text' },
        { name: 'email', type: 'email' },
        { name: 'registration_address', type: 'text' },
        { name: 'passport_series', type: 'text' },
        { name: 'passport_number', type: 'text' },
        { name: 'passport_issued_by', type: 'text' },
        { name: 'passport_date', type: 'date' },
        { name: 'pdn_consent_at', type: 'date' },
        { name: 'pdn_consent_version', type: 'text' },
      ],
      indexes: [
        'CREATE INDEX idx_owners_email ON owners (email)',
        'CREATE INDEX idx_owners_phone ON owners (phone)',
      ],
    });

    // Коллекция tenants
    await db.collection('tenants').create({
      name: 'tenants',
      type: 'base',
      schema: [
        { name: 'full_name', type: 'text', required: true },
        { name: 'phone', type: 'text' },
        { name: 'email', type: 'email' },
        { name: 'pdn_consent_at', type: 'date' },
        { name: 'pdn_consent_version', type: 'text' },
      ],
      indexes: [
        'CREATE INDEX idx_tenants_email ON tenants (email)',
        'CREATE INDEX idx_tenants_phone ON tenants (phone)',
      ],
    });

    // Коллекция objects
    await db.collection('objects').create({
      name: 'objects',
      type: 'base',
      schema: [
        { name: 'owner', type: 'relation', required: true, options: { collectionId: 'owners', maxSelect: 1 } },
        { name: 'name', type: 'text', required: true },
        { name: 'address', type: 'text', required: true },
        { name: 'type', type: 'select', required: true, options: { values: ['apartment', 'house', 'commercial', 'room'] } },
        { name: 'area', type: 'number' },
        { name: 'rooms', type: 'number' },
        { name: 'notes', type: 'editor' },
        { name: 'status', type: 'select', options: { values: ['active', 'inactive'] }, options: { maxSelect: 1 } },
      ],
      indexes: [
        'CREATE INDEX idx_objects_owner ON objects (owner)',
        'CREATE INDEX idx_objects_type ON objects (type)',
      ],
    });
  },

  down: async (db) => {
    await db.collection('objects').delete();
    await db.collection('tenants').delete();
    await db.collection('owners').delete();
  },
};
