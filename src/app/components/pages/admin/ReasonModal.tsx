import { useEffect, useRef } from 'react';
import { Loader2, AlertTriangle, Ban } from 'lucide-react';
import { Button } from '../../ui/button';

interface ReasonModalProps {
    type: 'reject' | 'suspend';
    reasonText: string;
    onReasonChange: (v: string) => void;
    onConfirm: () => void;
    onCancel: () => void;
    loading: boolean;
}

export function ReasonModal({
    type, reasonText, onReasonChange, onConfirm, onCancel, loading,
}: ReasonModalProps) {
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Auto-focus textarea when modal opens
    useEffect(() => {
        const t = setTimeout(() => textareaRef.current?.focus(), 80);
        return () => clearTimeout(t);
    }, []);

    // Close on Escape
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !loading) onCancel(); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [loading, onCancel]);

    const isReject = type === 'reject';

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
            aria-modal="true"
            role="dialog"
            aria-labelledby="reason-modal-title"
        >
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={() => !loading && onCancel()}
            />

            {/* Panel */}
            <div className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md animate-scale-in">
                {/* Icon + Title */}
                <div className="flex items-start gap-3 mb-4">
                    <div className={`flex items-center justify-center w-10 h-10 rounded-xl shrink-0 ${isReject ? 'bg-red-100' : 'bg-amber-100'}`}>
                        {isReject
                            ? <Ban className="h-5 w-5 text-red-600" />
                            : <AlertTriangle className="h-5 w-5 text-amber-600" />
                        }
                    </div>
                    <div>
                        <h3 id="reason-modal-title" className="font-semibold text-slate-900 text-base">
                            {isReject ? 'Reject Operator' : 'Suspend Operator'}
                        </h3>
                        <p className="text-sm text-slate-500 mt-0.5">
                            This action will be logged in the audit trail.
                        </p>
                    </div>
                </div>

                {/* Reason Input */}
                <div className="mb-5">
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Reason <span className="text-red-500">*</span>
                    </label>
                    <textarea
                        ref={textareaRef}
                        className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm h-24 resize-none bg-slate-50 placeholder-slate-400 text-slate-900 transition-colors duration-150 focus:border-blue-500 focus:bg-white focus:shadow-[0_0_0_3px_rgba(59,130,246,0.15)] outline-none"
                        value={reasonText}
                        onChange={(e) => onReasonChange(e.target.value)}
                        placeholder={`Enter reason for ${isReject ? 'rejection' : 'suspension'}…`}
                        disabled={loading}
                    />
                </div>

                {/* Actions */}
                <div className="flex gap-2.5">
                    <Button
                        className={`flex-1 ${isReject
                            ? 'bg-red-600 hover:bg-red-700 active:bg-red-800'
                            : 'bg-amber-600 hover:bg-amber-700 active:bg-amber-800'
                            } text-white transition-all duration-150`}
                        onClick={onConfirm}
                        disabled={!reasonText.trim() || loading}
                    >
                        {loading && <Loader2 className="h-4 w-4 animate-spin mr-1.5" />}
                        Confirm {isReject ? 'Rejection' : 'Suspension'}
                    </Button>
                    <Button
                        variant="outline"
                        className="border-slate-200 hover:bg-slate-50 text-slate-700"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancel
                    </Button>
                </div>
            </div>
        </div>
    );
}
