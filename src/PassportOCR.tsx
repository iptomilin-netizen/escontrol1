import React, { useState, useRef } from 'react';
import { Camera, Upload, Loader2, CheckCircle, X } from 'lucide-react';

interface PassportOCRProps {
  onRecognize: (data: {
    fullName: string;
    series: string;
    number: string;
    issuedBy: string;
    issueDate: string;
    registrationAddress: string;
    birthDate?: string;
    photo?: string;
  }) => void;
  onCancel: () => void;
}

export default function PassportOCR({ onRecognize, onCancel }: PassportOCRProps) {
  const [image, setImage] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [recognizedText, setRecognizedText] = useState('');
  const [manualMode, setManualMode] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    series: '',
    number: '',
    issuedBy: '',
    issueDate: '',
    registrationAddress: '',
    birthDate: '',
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async () => {
    if (!image) return;
    setProcessing(true);

    try {
      // @ts-ignore - Tesseract.js
      const Tesseract = await import('tesseract.js');
      const { data: { text } } = await Tesseract.recognize(image, 'rus+eng');
      setRecognizedText(text);
      
      // Попытка извлечь данные из текста
      const extractedData = extractPassportData(text);
      setFormData(extractedData);
    } catch (error) {
      console.error('OCR error:', error);
      setManualMode(true);
    } finally {
      setProcessing(false);
    }
  };

  const extractPassportData = (text: string) => {
    const data = {
      fullName: '',
      series: '',
      number: '',
      issuedBy: '',
      issueDate: '',
      registrationAddress: '',
      birthDate: '',
    };

    // Извлечение серии и номера (формат: 0000 000000)
    const passportNumberMatch = text.match(/(\d{4})\s*(\d{6})/);
    if (passportNumberMatch) {
      data.series = passportNumberMatch[1];
      data.number = passportNumberMatch[2];
    }

    // Извлечение даты (формат: DD.MM.YYYY или DD-MM-YYYY)
    const dateMatches = text.match(/(\d{2})[.\-\/](\d{2})[.\-\/](\d{4})/g);
    if (dateMatches && dateMatches.length > 0) {
      data.issueDate = dateMatches[0];
      if (dateMatches.length > 1) {
        data.birthDate = dateMatches[1];
      }
    }

    // Извлечение ФИО (упрощённо - ищем строки с кириллицей)
    const cyrillicLines = text.split('\n').filter(line => /[а-яА-Я]{3,}/.test(line));
    if (cyrillicLines.length > 0) {
      data.fullName = cyrillicLines.slice(0, 3).join(' ').trim();
    }

    return data;
  };

  const handleSubmit = () => {
    onRecognize({
      ...formData,
      photo: image || undefined,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="p-4 border-b flex items-center justify-between flex-shrink-0">
          <div>
            <h3 className="font-semibold text-lg">Данные паспорта</h3>
            <p className="text-sm text-slate-500">Загрузите фото или введите данные вручную</p>
          </div>
          <button onClick={onCancel} className="p-2 hover:bg-slate-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto flex-1">
          {!image && !manualMode ? (
            <div className="space-y-4">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition"
              >
                <Camera className="w-12 h-12 mx-auto mb-3 text-slate-400" />
                <p className="font-medium text-slate-700">Загрузите фото паспорта</p>
                <p className="text-sm text-slate-500 mt-1">Нажмите или перетащите файл</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <div className="text-center">
                <button
                  onClick={() => setManualMode(true)}
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  Или введите данные вручную
                </button>
              </div>
            </div>
          ) : image && !recognizedText && !processing ? (
            <div className="space-y-4">
              <div className="relative">
                <img src={image} alt="Паспорт" className="w-full rounded-lg" />
                <button
                  onClick={() => { setImage(null); setRecognizedText(''); }}
                  className="absolute top-2 right-2 bg-white/90 p-2 rounded-full hover:bg-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <button
                onClick={processImage}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 font-medium"
              >
                <CheckCircle className="w-5 h-5" />
                Распознать текст
              </button>
              <button
                onClick={() => setManualMode(true)}
                className="w-full text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                Ввести данные вручную
              </button>
            </div>
          ) : processing ? (
            <div className="text-center py-12">
              <Loader2 className="w-12 h-12 mx-auto mb-4 text-blue-600 animate-spin" />
              <p className="font-medium">Распознавание текста...</p>
              <p className="text-sm text-slate-500 mt-1">Это может занять несколько секунд</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recognizedText && (
                <div className="bg-slate-50 rounded-lg p-3 max-h-32 overflow-y-auto">
                  <p className="text-xs text-slate-500 mb-1">Распознанный текст:</p>
                  <p className="text-xs text-slate-700 whitespace-pre-wrap">{recognizedText}</p>
                </div>
              )}
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium mb-1">ФИО *</label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 outline-none"
                    placeholder="Иванов Иван Иванович"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">Серия *</label>
                    <input
                      type="text"
                      value={formData.series}
                      onChange={e => setFormData({ ...formData, series: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2 outline-none"
                      placeholder="0000"
                      maxLength={4}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Номер *</label>
                    <input
                      type="text"
                      value={formData.number}
                      onChange={e => setFormData({ ...formData, number: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2 outline-none"
                      placeholder="000000"
                      maxLength={6}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Дата рождения</label>
                  <input
                    type="date"
                    value={formData.birthDate}
                    onChange={e => setFormData({ ...formData, birthDate: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Кем выдан *</label>
                  <input
                    type="text"
                    value={formData.issuedBy}
                    onChange={e => setFormData({ ...formData, issuedBy: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 outline-none"
                    placeholder="ОВД района..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Дата выдачи *</label>
                  <input
                    type="date"
                    value={formData.issueDate}
                    onChange={e => setFormData({ ...formData, issueDate: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Адрес регистрации *</label>
                  <input
                    type="text"
                    value={formData.registrationAddress}
                    onChange={e => setFormData({ ...formData, registrationAddress: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 outline-none"
                    placeholder="г. Москва, ул..."
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {(recognizedText || manualMode) && (
          <div className="p-4 border-t bg-slate-50 flex gap-2 flex-shrink-0">
            <button
              onClick={onCancel}
              className="px-4 py-2.5 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              Отмена
            </button>
            <div className="flex-1" />
            <button
              onClick={handleSubmit}
              disabled={!formData.fullName || !formData.series || !formData.number}
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              <CheckCircle className="w-4 h-4" /> Сохранить данные
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
