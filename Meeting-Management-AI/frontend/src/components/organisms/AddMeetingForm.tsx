import { useState } from 'react';
import type { MeetingPayload, Participant } from '../../types';
import Button from '../atoms/Button';
import ErrorMessage from '../atoms/ErrorMessage';
import Field from '../atoms/Field';
import Modal from '../atoms/Modal';
import { Upload, Loader2 } from 'lucide-react'; 
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const emptyForm = {
    title: '',
    description: '',
    meetingDate: '',
    rawTranscript: '',
    participantsText: '',
};

interface AddMeetingFormProps {
    loading: boolean;
    onClose: () => void;
    onSubmit: (payload: MeetingPayload) => Promise<void>;
}

interface StoredUser {
    id: number;
    username: string;
}

function getCurrentUser(): StoredUser | null {
    try {
        const raw = localStorage.getItem('autominutes_user');
        return raw ? (JSON.parse(raw) as StoredUser) : null;
    } catch {
        return null;
    }
}

function parseParticipants(text: string): Participant[] {
    return text
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
            const [name = '', email = '', participantRole = ''] = line.split(',').map((item) => item.trim());
            return { name, email, participantRole };
        })
        .filter((participant) => participant.name.length > 0);
}

export default function AddMeetingForm({ loading, onClose, onSubmit }: AddMeetingFormProps) {
    const [form, setForm] = useState(emptyForm);
    const [formError, setFormError] = useState('');
    const [attempted, setAttempted] = useState(false);
    const [isExtracting, setIsExtracting] = useState(false);

    const currentUser = getCurrentUser();

    const missingTitle = !form.title.trim();
    const missingDate = !form.meetingDate;
    const canSave = !missingTitle && !missingDate && !!currentUser;

    const missingItems = [missingTitle && 'Title', missingDate && 'Date and time'].filter(Boolean);
    const saveTooltip = canSave ? undefined : `Required: ${missingItems.join(', ')}`;
    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        event.target.value = '';
        setFormError('');

        if (file.type === 'text/plain') {
            const reader = new FileReader();
            reader.onload = (e) => {
                const text = e.target?.result as string;
                setForm((c) => ({ ...c, rawTranscript: text }));
            };
            reader.readAsText(file);
            
        } else if (file.type === 'application/pdf') {
            try {
                setIsExtracting(true); // Start the loading spinner
                const arrayBuffer = await file.arrayBuffer();
                
                const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
                let fullText = '';

                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const textContent = await page.getTextContent();
                    
                    // Stitch the text items together
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    const pageText = textContent.items.map((item: any) => item.str).join(' ');
                    fullText += pageText + '\n\n';
                }

                setForm((c) => ({ ...c, rawTranscript: fullText.trim() }));
            } catch (err) {
                console.error(err);
                setFormError('Failed to read PDF file. It might be corrupted or protected.');
            } finally {
                setIsExtracting(false); 
            }
        } else {
            setFormError('Please upload a valid .txt or .pdf file.');
        }
    };

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setAttempted(true);
        setFormError('');

        if (!currentUser) {
            setFormError('No logged-in user found. Please log in again.');
            return;
        }

        if (!canSave) {
            setFormError(`Please fill in: ${missingItems.join(', ')}.`);
            return;
        }

        await onSubmit({
            title: form.title.trim(),
            description: form.description.trim(),
            meetingDate: form.meetingDate,
            rawTranscript: form.rawTranscript.trim(),
            processingStatus: 'IDLE',
            uploader: { id: currentUser.id },
            participants: parseParticipants(form.participantsText),
        });

        setForm(emptyForm);
        setAttempted(false);
    }

    const fieldError = (missing: boolean) =>
        attempted && missing ? 'border-red-400 ring-1 ring-red-300' : '';

    return (
        <Modal title="Add Meeting" subtitle="Fields marked with * are required." onClose={onClose}>
            <form onSubmit={(event) => void handleSubmit(event)}>
                <ErrorMessage message={formError} />

                <div className="mt-4 grid gap-4">
                    <Field label="Title *">
                        <input
                            value={form.title}
                            onChange={(e) => setForm((c) => ({ ...c, title: e.target.value }))}
                            className={`w-full rounded-2xl border border-[#BCBD8B] bg-[#EFF1ED] px-4 py-3 outline-none focus:ring-2 focus:ring-[#717744] ${fieldError(missingTitle)}`}
                        />
                    </Field>

                    <Field label="Date and time *">
                        <input
                            type="datetime-local"
                            value={form.meetingDate}
                            onChange={(e) => setForm((c) => ({ ...c, meetingDate: e.target.value }))}
                            className={`w-full rounded-2xl border border-[#BCBD8B] bg-[#EFF1ED] px-4 py-3 outline-none focus:ring-2 focus:ring-[#717744] ${fieldError(missingDate)}`}
                        />
                    </Field>

                    <Field label="Description">
            <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm((c) => ({ ...c, description: e.target.value }))}
                className="w-full rounded-2xl border border-[#BCBD8B] bg-[#EFF1ED] px-4 py-3 outline-none focus:ring-2 focus:ring-[#717744]"
            />
                    </Field>

                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold">Transcript</span>
                            
                            {/* Sleek Upload Button */}
                            <label className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                                isExtracting 
                                    ? 'cursor-not-allowed bg-gray-200 text-gray-500' 
                                    : 'cursor-pointer bg-[#BCBD8B]/30 text-[#373D20] hover:bg-[#BCBD8B]/60'
                            }`}>
                                {isExtracting ? (
                                    <Loader2 size={14} className="animate-spin" />
                                ) : (
                                    <Upload size={14} strokeWidth={2.5} />
                                )}
                                {isExtracting ? 'Reading PDF...' : 'Upload File'}
                                <input
                                    type="file"
                                    accept=".txt,.pdf"
                                    className="hidden"
                                    disabled={isExtracting}
                                    onChange={(e) => void handleFileUpload(e)}
                                />
                            </label>
                        </div>
                        <textarea
                            rows={6}
                            value={form.rawTranscript}
                            onChange={(e) => setForm((c) => ({ ...c, rawTranscript: e.target.value }))}
                            placeholder="Paste meeting transcript here or upload a file..."
                            className="w-full rounded-2xl border border-[#BCBD8B] bg-[#EFF1ED] px-4 py-3 outline-none focus:ring-2 focus:ring-[#717744]"
                        />
                    </div>

                    <Field label="Participants">
            <textarea
                rows={4}
                value={form.participantsText}
                onChange={(e) => setForm((c) => ({ ...c, participantsText: e.target.value }))}
                placeholder={'One per line: Name, email, role\nExample: Ana Popescu, ana@email.com, Project Manager'}
                className="w-full rounded-2xl border border-[#BCBD8B] bg-[#EFF1ED] px-4 py-3 outline-none focus:ring-2 focus:ring-[#717744]"
            />
                    </Field>
                </div>

                <div className="mt-6 flex justify-end gap-3">
                    <Button type="button" variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <span title={saveTooltip} className="inline-block">
            <Button
                type="submit"
                disabled={loading}
                className={!canSave ? '!bg-gray-300 !text-gray-500 cursor-not-allowed' : ''}
            >
              {loading ? 'Saving...' : !canSave ? '⚠ Save Meeting' : 'Save Meeting'}
            </Button>
          </span>
                </div>
            </form>
        </Modal>
    );
}