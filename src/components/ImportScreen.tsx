import React, { useState } from 'react';
import { Download, Upload, CheckCircle, AlertCircle, FileJson } from 'lucide-react';
import pb from '../lib/pb';

interface ImportResult {
  entity: string;
  total: number;
  migrated: number;
  skipped: number;
  errors: number;
}

interface ImportReport {
  results: ImportResult[];
  timestamp: string;
}

export default function ImportScreen() {
  const [isImporting, setIsImporting] = useState(false);
  const [report, setReport] = useState<ImportReport | null>(null);
  const [dryRun, setDryRun] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const exportLocalStorage = () => {
    const data: Record<string, any> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('pm_')) {
        data[key] = JSON.parse(localStorage.getItem(key) || 'null');
      }
    }
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pm_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importData = async () => {
    setIsImporting(true);
    setError(null);
    
    const results: ImportResult[] = [];
    
    try {
      // Импорт объектов (properties -> objects)
      const propertiesJson = localStorage.getItem('pm_properties');
      if (propertiesJson) {
        const properties = JSON.parse(propertiesJson);
        let migrated = 0, skipped = 0, errors = 0;
        
        for (const prop of properties) {
          try {
            if (dryRun) {
              migrated++;
              continue;
            }
            
            await pb.collection('objects').create({
              name: prop.name,
              address: prop.address,
              type: prop.type,
              area: prop.area || 0,
              rooms: prop.rooms || 1,
              owner: prop.ownerId || '', // Нужно будет маппить
              notes: prop.notes || '',
            });
            migrated++;
          } catch (e) {
            errors++;
            console.error('Error importing property:', prop, e);
          }
        }
        
        results.push({
          entity: 'Объекты недвижимости',
          total: properties.length,
          migrated,
          skipped,
          errors,
        });
      }
      
      // Импорт собственников (owners)
      const ownersJson = localStorage.getItem('pm_owners');
      if (ownersJson) {
        const owners = JSON.parse(ownersJson);
        let migrated = 0, skipped = 0, errors = 0;
        
        for (const owner of owners) {
          try {
            if (dryRun) {
              migrated++;
              continue;
            }
            
            await pb.collection('owners').create({
              full_name: owner.fullName,
              phone: owner.phone || '',
              email: owner.email || '',
              registration_address: owner.registrationAddress || '',
              passport_series: owner.passportSeries || '',
              passport_number: owner.passportNumber || '',
              passport_issued_by: owner.passportIssuedBy || '',
              passport_date: owner.passportDate || '',
              pdn_consent_at: owner.pdnConsentDate || null,
            });
            migrated++;
          } catch (e) {
            errors++;
            console.error('Error importing owner:', owner, e);
          }
        }
        
        results.push({
          entity: 'Собственники',
          total: owners.length,
          migrated,
          skipped,
          errors,
        });
      }
      
      // Импорт арендаторов (tenants)
      const tenantsJson = localStorage.getItem('pm_tenants');
      if (tenantsJson) {
        const tenants = JSON.parse(tenantsJson);
        let migrated = 0, skipped = 0, errors = 0;
        
        for (const tenant of tenants) {
          try {
            if (dryRun) {
              migrated++;
              continue;
            }
            
            await pb.collection('tenants').create({
              full_name: tenant.name,
              phone: tenant.phone || '',
              email: tenant.email || '',
              pdn_consent_at: tenant.pdnConsentDate || null,
            });
            migrated++;
          } catch (e) {
            errors++;
            console.error('Error importing tenant:', tenant, e);
          }
        }
        
        results.push({
          entity: 'Арендаторы',
          total: tenants.length,
          migrated,
          skipped,
          errors,
        });
      }
      
      // Импорт договоров аренды (contracts -> leases)
      const contractsJson = localStorage.getItem('pm_contracts');
      if (contractsJson) {
        const contracts = JSON.parse(contractsJson);
        let migrated = 0, skipped = 0, errors = 0;
        
        for (const contract of contracts) {
          try {
            if (dryRun) {
              migrated++;
              continue;
            }
            
            await pb.collection('leases').create({
              owner: contract.ownerId || '',
              object: contract.propertyId || '',
              tenant: contract.tenantId || '',
              rent_rate_kop: Math.round((contract.rentAmount || 0) * 100),
              deposit_kop: Math.round((contract.deposit || 0) * 100),
              start_date: contract.startDate,
              end_date: contract.endDate,
              status: contract.status || 'draft',
              notes: contract.notes || '',
              terms: contract.contractTerms || [],
              tenant_pdn_consent: contract.tenantPdnConsent || false,
              tenant_pdn_consent_date: contract.tenantPdnConsentDate || null,
              owner_pdn_consent: contract.ownerPdnConsent || false,
              owner_pdn_consent_date: contract.ownerPdnConsentDate || null,
              renewal_tenant_confirmed: contract.renewalTenantConfirmed || false,
              renewal_owner_confirmed: contract.renewalOwnerConfirmed || false,
              template_id: contract.templateId || '',
            });
            migrated++;
          } catch (e) {
            errors++;
            console.error('Error importing contract:', contract, e);
          }
        }
        
        results.push({
          entity: 'Договоры аренды',
          total: contracts.length,
          migrated,
          skipped,
          errors,
        });
      }
      
      // Импорт показаний счётчиков (meterReadings -> meter_readings)
      const readingsJson = localStorage.getItem('pm_meter_readings');
      if (readingsJson) {
        const readings = JSON.parse(readingsJson);
        let migrated = 0, skipped = 0, errors = 0;
        
        for (const reading of readings) {
          try {
            if (dryRun) {
              migrated++;
              continue;
            }
            
            // Сначала создаём meter если его нет
            // Это упрощённая версия - в реальности нужен маппинг
            await pb.collection('meter_readings').create({
              meter: '', // Нужно будет маппить
              lease: '', // Нужно будет маппить
              owner: '', // Нужно будет маппить
              tenant: '', // Нужно будет маппить
              period: reading.date,
              value: reading.currentValue,
              previous_value: reading.previousValue,
              tariff_kop: Math.round((reading.tariff || 0) * 100),
              total_kop: Math.round((reading.totalAmount || 0) * 100),
            });
            migrated++;
          } catch (e) {
            errors++;
            console.error('Error importing meter reading:', reading, e);
          }
        }
        
        results.push({
          entity: 'Показания счётчиков',
          total: readings.length,
          migrated,
          skipped,
          errors,
        });
      }
      
      // Импорт напоминаний (reminders)
      const remindersJson = localStorage.getItem('pm_reminders');
      if (remindersJson) {
        const reminders = JSON.parse(remindersJson);
        let migrated = 0, skipped = 0, errors = 0;
        
        for (const reminder of reminders) {
          try {
            if (dryRun) {
              migrated++;
              continue;
            }
            
            await pb.collection('reminders').create({
              owner: '', // Нужно будет маппить
              object: reminder.propertyId || '',
              lease: reminder.contractId || '',
              type: reminder.type,
              title: reminder.title,
              description: reminder.description || '',
              due_date: reminder.dueDate,
              is_completed: reminder.isCompleted || false,
              target_user: reminder.targetUserId || '',
            });
            migrated++;
          } catch (e) {
            errors++;
            console.error('Error importing reminder:', reminder, e);
          }
        }
        
        results.push({
          entity: 'Напоминания',
          total: reminders.length,
          migrated,
          skipped,
          errors,
        });
      }
      
      // Импорт тарифов ЖКУ (utilityRates -> utility_tariffs)
      const ratesJson = localStorage.getItem('pm_utility_rates');
      if (ratesJson) {
        const rates = JSON.parse(ratesJson);
        let migrated = 0, skipped = 0, errors = 0;
        
        const services = [
          { service: 'water_cold', rate: rates.water_cold },
          { service: 'water_hot', rate: rates.water_hot },
          { service: 'electricity', rate: rates.electricity },
          { service: 'gas', rate: rates.gas },
        ];
        
        for (const s of services) {
          try {
            if (dryRun) {
              migrated++;
              continue;
            }
            
            await pb.collection('utility_tariffs').create({
              service: s.service,
              rate_kop: Math.round(s.rate * 100),
              valid_from: new Date().toISOString().split('T')[0],
            });
            migrated++;
          } catch (e) {
            errors++;
            console.error('Error importing utility rate:', s, e);
          }
        }
        
        results.push({
          entity: 'Тарифы ЖКУ',
          total: services.length,
          migrated,
          skipped,
          errors,
        });
      }
      
      // Импорт шаблонов договоров (contractTemplates)
      const templatesJson = localStorage.getItem('pm_contract_templates');
      if (templatesJson) {
        const templates = JSON.parse(templatesJson);
        let migrated = 0, skipped = 0, errors = 0;
        
        for (const template of templates) {
          try {
            if (dryRun) {
              migrated++;
              continue;
            }
            
            await pb.collection('contract_templates').create({
              name: template.name,
              property_type: template.propertyType,
              clauses: template.clauses || [],
              special_conditions: template.specialConditions || [],
              version: template.version || '1.0',
            });
            migrated++;
          } catch (e) {
            errors++;
            console.error('Error importing template:', template, e);
          }
        }
        
        results.push({
          entity: 'Шаблоны договоров',
          total: templates.length,
          migrated,
          skipped,
          errors,
        });
      }
      
      // Импорт договоров управления (managementContracts -> owner_contracts)
      const managementJson = localStorage.getItem('pm_management_contracts');
      if (managementJson) {
        const management = JSON.parse(managementJson);
        let migrated = 0, skipped = 0, errors = 0;
        
        for (const contract of management) {
          try {
            if (dryRun) {
              migrated++;
              continue;
            }
            
            await pb.collection('owner_contracts').create({
              owner: contract.ownerId || '',
              object: contract.propertyId || '',
              date_from: contract.startDate,
              date_to: contract.endDate,
              commission_percent: contract.commissionPercent || 10,
              fixed_fee_kop: contract.fixedFee ? Math.round(contract.fixedFee * 100) : 0,
              responsibilities: contract.responsibilities || [],
              status: contract.status || 'active',
              notes: contract.notes || '',
            });
            migrated++;
          } catch (e) {
            errors++;
            console.error('Error importing management contract:', contract, e);
          }
        }
        
        results.push({
          entity: 'Договоры управления',
          total: management.length,
          migrated,
          skipped,
          errors,
        });
      }
      
      const importReport: ImportReport = {
        results,
        timestamp: new Date().toISOString(),
      };
      
      setReport(importReport);
      
      if (!dryRun) {
        // Устанавливаем флаг миграции
        localStorage.setItem('pm_migrated_at', new Date().toISOString());
      }
      
    } catch (e) {
      setError('Ошибка импорта: ' + (e as Error).message);
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Импорт данных из localStorage</h1>
      
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <h2 className="font-semibold mb-2 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-blue-600" />
          Важно
        </h2>
        <ul className="list-disc list-inside space-y-1 text-sm text-blue-900">
          <li>Перед импортом создайте резервную копию данных</li>
          <li>Режим "Тестовый прогон" показывает что будет импортировано без реальной записи</li>
          <li>После успешного импорта данные в localStorage не удаляются автоматически</li>
          <li>Связи между объектами (owner, tenant, property) требуют ручного маппинга ID</li>
        </ul>
      </div>
      
      <div className="flex gap-4 mb-6">
        <button
          onClick={exportLocalStorage}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          <Download className="w-5 h-5" />
          Экспорт в JSON
        </button>
        
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={dryRun}
            onChange={(e) => setDryRun(e.target.checked)}
            className="w-4 h-4"
          />
          <span className="text-sm">Тестовый прогон (без записи)</span>
        </label>
      </div>
      
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-900">{error}</p>
        </div>
      )}
      
      <button
        onClick={importData}
        disabled={isImporting}
        className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed mb-6"
      >
        <Upload className="w-5 h-5" />
        {isImporting ? 'Импорт...' : dryRun ? 'Запустить тестовый прогон' : 'Начать импорт'}
      </button>
      
      {report && (
        <div className="bg-white border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <CheckCircle className="w-6 h-6 text-green-600" />
            Отчёт об импорте
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            {dryRun ? 'Тестовый прогон' : 'Импорт завершён'}: {new Date(report.timestamp).toLocaleString('ru-RU')}
          </p>
          
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2">Сущность</th>
                <th className="text-right py-2">Всего</th>
                <th className="text-right py-2">Перенесено</th>
                <th className="text-right py-2">Пропущено</th>
                <th className="text-right py-2">Ошибки</th>
              </tr>
            </thead>
            <tbody>
              {report.results.map((result, i) => (
                <tr key={i} className="border-b">
                  <td className="py-2">{result.entity}</td>
                  <td className="text-right py-2">{result.total}</td>
                  <td className="text-right py-2 text-green-600">{result.migrated}</td>
                  <td className="text-right py-2 text-gray-600">{result.skipped}</td>
                  <td className="text-right py-2 text-red-600">{result.errors}</td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {!dryRun && (
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-900">
                ✓ Импорт завершён. Флаг миграции установлен в localStorage.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
