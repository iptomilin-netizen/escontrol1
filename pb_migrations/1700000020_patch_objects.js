// 1700000020_patch_objects.js
// Ставка на объекте + доступ жильцу к его объекту через обратную связь договора.
migrate((app) => {
  const c = app.findCollectionByNameOrId("objects");

  let has = false;
  try { has = !!c.fields.getByName("rent_rate_kop"); } catch (e) {}
  if (!has) c.fields.add(new Field({ name: "rent_rate_kop", type: "number" }));

  c.listRule   = '@request.auth.role = "manager" || owner = @request.auth.owner';
  c.viewRule   = '@request.auth.role = "manager" || owner = @request.auth.owner || leases_via_object.tenant = @request.auth.tenant';
  c.createRule = '@request.auth.role = "manager"';
  c.updateRule = '@request.auth.role = "manager"';
  c.deleteRule = '@request.auth.role = "manager"';

  app.save(c);
  console.log("✅ objects: rent_rate_kop + правила доступа");
}, (app) => {
  try {
    const c = app.findCollectionByNameOrId("objects");
    try { c.fields.remove(c.fields.getByName("rent_rate_kop")); } catch (e) {}
    c.listRule   = '@request.auth.role = "manager" || owner = @request.auth.owner';
    c.viewRule   = '@request.auth.role = "manager" || owner = @request.auth.owner';
    c.createRule = '@request.auth.role = "manager"';
    c.updateRule = '@request.auth.role = "manager"';
    c.deleteRule = '@request.auth.role = "manager"';
    app.save(c);
  } catch (e) {}
});
