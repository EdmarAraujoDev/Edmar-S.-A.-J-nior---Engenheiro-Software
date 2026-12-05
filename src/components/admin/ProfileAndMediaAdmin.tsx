import React, { useEffect, useState } from 'react';
import { FileText, KeyRound, Trash2, Upload } from 'lucide-react';
import { usePortfolio, type UploadedMediaAsset } from '@/context/PortfolioContext';
import { apiRequest } from '@/lib/api';
import { Button, Card, inputClass, InputLabel } from '@/components/ui/Primitives';
import { LinesTextarea } from '@/components/admin/LinesInput';
import type { Profile } from '@/types/portfolio';

export const ProfileAdminSection: React.FC = () => {
  const { data, updateProfile, uploadFile } = usePortfolio();
  const [form, setForm] = useState<Omit<Profile, 'id' | 'updatedAt'> | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data?.profile) {
      const { id: _id, updatedAt: _updatedAt, ...rest } = data.profile;
      setForm(rest);
    }
  }, [data?.profile]);

  if (!form) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(form);
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const asset = await uploadFile(file, 'resume');
    setForm((prev) => (prev ? { ...prev, resumeUrl: asset.url, resumeFileName: asset.originalName } : prev));
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const asset = await uploadFile(file, 'avatar');
    setForm((prev) => (prev ? { ...prev, avatarUrl: asset.url } : prev));
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
      <Card className="p-6 space-y-4">
        <h2 className="text-lg font-semibold text-white">Dados Pessoais &amp; Apresentação</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <InputLabel label="Nome completo">
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className={inputClass}
            />
          </InputLabel>
          <InputLabel label="Nome profissional">
            <input
              type="text"
              required
              value={form.displayName}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })}
              className={inputClass}
            />
          </InputLabel>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <InputLabel label="Título profissional">
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={inputClass}
            />
          </InputLabel>
          <InputLabel label="Localização">
            <input
              type="text"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className={inputClass}
            />
          </InputLabel>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <InputLabel label="LinkedIn URL">
            <input
              type="url"
              value={form.linkedinUrl}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              className={inputClass}
            />
          </InputLabel>
          <InputLabel label="GitHub URL">
            <input
              type="url"
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              className={inputClass}
            />
          </InputLabel>
          <InputLabel label="E-mail de contato">
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="seu@email.com"
              className={inputClass}
            />
          </InputLabel>
        </div>

        <InputLabel label="Headline (Dashboard)">
          <textarea
            rows={2}
            value={form.headline}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
            className={inputClass}
          />
        </InputLabel>

        <LinesTextarea
          label="Parágrafos de apresentação (Sobre mim)"
          hint="Um parágrafo por linha"
          rows={6}
          value={form.bioParagraphs}
          onChange={(bioParagraphs) => setForm({ ...form, bioParagraphs })}
        />

        <InputLabel label="Objetivo profissional">
          <textarea
            rows={2}
            value={form.careerObjective}
            onChange={(e) => setForm({ ...form, careerObjective: e.target.value })}
            className={inputClass}
          />
        </InputLabel>

        <div className="grid gap-4 border-t border-slate-800 pt-4 sm:grid-cols-2">
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-300">Currículo em PDF</p>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700">
                <Upload className="h-3.5 w-3.5" />
                Enviar PDF
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => void handleResumeUpload(e)}
                  className="hidden"
                />
              </label>
              {form.resumeUrl && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, resumeUrl: '', resumeFileName: '' })}
                  className="text-xs text-rose-400 hover:text-rose-300"
                >
                  Remover PDF
                </button>
              )}
            </div>
            <input
              type="text"
              value={form.resumeUrl}
              onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
              placeholder="Ou cole a URL do currículo PDF"
              className={inputClass}
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-300">Foto / Avatar (opcional)</p>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700">
                <Upload className="h-3.5 w-3.5" />
                Enviar Imagem
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleAvatarUpload(e)}
                  className="hidden"
                />
              </label>
              {form.avatarUrl && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, avatarUrl: '' })}
                  className="text-xs text-rose-400 hover:text-rose-300"
                >
                  Remover foto
                </button>
              )}
            </div>
            <input
              type="text"
              value={form.avatarUrl}
              onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
              placeholder="Ou cole a URL da imagem"
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button type="submit" disabled={saving}>
            {saving ? 'Salvando...' : 'Salvar Perfil'}
          </Button>
        </div>
      </Card>
    </form>
  );
};

export const MediaAndSecuritySection: React.FC = () => {
  const { uploadFile, notify } = usePortfolio();
  const [assets, setAssets] = useState<UploadedMediaAsset[]>([]);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  const loadAssets = async () => {
    const list = await apiRequest<UploadedMediaAsset[]>('/api/media');
    setAssets(list);
  };

  useEffect(() => {
    void loadAssets();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadFile(file, 'general');
    await loadAssets();
  };

  const handleDeleteAsset = async (id: string) => {
    await apiRequest(`/api/media/${id}`, { method: 'DELETE' });
    notify('info', 'Arquivo removido.');
    await loadAssets();
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangingPass(true);
    try {
      await apiRequest('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      notify('success', 'Senha administrativa atualizada com sucesso.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Erro ao alterar senha.');
    } finally {
      setChangingPass(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">Biblioteca de Imagens &amp; Documentos</h2>
            <p className="text-xs text-slate-400">
              Envie imagens para projetos ou documentos PDF e copie a URL gerada para vincular onde desejar.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-500">
            <Upload className="h-3.5 w-3.5" />
            Upload de arquivo
            <input type="file" accept="image/*,application/pdf" onChange={(e) => void handleUpload(e)} className="hidden" />
          </label>
        </div>

        {assets.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-800 p-6 text-center text-xs text-slate-500">
            Nenhum arquivo enviado ainda.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {assets.map((asset) => (
              <div key={asset.id} className="rounded-xl border border-slate-800 bg-[#060A12] p-3 space-y-2">
                {asset.mimeType.startsWith('image/') ? (
                  <img src={asset.url} alt={asset.originalName} className="h-28 w-full rounded-lg object-cover" />
                ) : (
                  <div className="flex h-28 items-center justify-center rounded-lg border border-slate-800 bg-[#0B111E] text-blue-400">
                    <FileText className="h-8 w-8" />
                  </div>
                )}
                <p className="truncate text-xs font-medium text-slate-200">{asset.originalName}</p>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(asset.url);
                      notify('info', `URL copiada: ${asset.url}`);
                    }}
                    className="truncate font-mono text-[11px] text-blue-400 hover:underline"
                  >
                    Copiar URL ({asset.url})
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteAsset(asset.id)}
                    className="text-rose-400 hover:text-rose-300"
                    aria-label="Excluir arquivo"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="p-6">
        <form onSubmit={(e) => void handlePasswordChange(e)} className="max-w-md space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-blue-400" />
            <h2 className="text-lg font-semibold text-white">Alterar Senha Administrativa</h2>
          </div>
          <InputLabel label="Senha atual">
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className={inputClass}
            />
          </InputLabel>
          <InputLabel label="Nova senha" hint="Mínimo 6 caracteres">
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={inputClass}
            />
          </InputLabel>
          <Button type="submit" disabled={changingPass}>
            {changingPass ? 'Atualizando...' : 'Atualizar senha'}
          </Button>
        </form>
      </Card>
    </div>
  );
};
