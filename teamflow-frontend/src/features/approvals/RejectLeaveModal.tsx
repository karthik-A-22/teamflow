
import { useEffect, useState, type FormEvent } from 'react';

import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';

interface RejectLeaveModalProps {
  open: boolean;
  employeeName: string;
  onClose: () => void;
  onSubmit: (comment: string) => void;
  isSubmitting: boolean;
}

export function RejectLeaveModal({
  open,
  employeeName,
  onClose,
  onSubmit,
  isSubmitting,
}: RejectLeaveModalProps) {
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setComment('');
      setError('');
    }
  }, [open]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedComment = comment.trim();

    if (!trimmedComment) {
      setError('Please provide a reason for rejecting this request.');
      return;
    }

    setError('');
    onSubmit(trimmedComment);
  };

  const handleCommentChange = (value: string) => {
    setComment(value);

    if (error && value.trim()) {
      setError('');
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Reject leave request"
      description={`You are rejecting the leave request from ${employeeName}.`}
      size="md"
      footer={
        <>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            form="reject-leave-form"
            variant="danger"
            loading={isSubmitting}
          >
            Reject request
          </Button>
        </>
      }
    >
      <form
        id="reject-leave-form"
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        <div>
          <label
            htmlFor="rejection-comment"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Rejection reason <span className="text-red-500">*</span>
          </label>

          <textarea
            id="rejection-comment"
            value={comment}
            onChange={(event) =>
              handleCommentChange(event.target.value)
            }
            placeholder="Explain why this leave request is being rejected..."
            rows={4}
            maxLength={500}
            disabled={isSubmitting}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error ? 'rejection-comment-error' : 'rejection-comment-hint'
            }
            className={[
              'w-full resize-none rounded-lg border bg-white px-3 py-2.5',
              'text-sm text-slate-900 placeholder:text-slate-400',
              'outline-none transition focus:ring-2',
              error
                ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
                : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100',
            ].join(' ')}
          />

          {error ? (
            <p
              id="rejection-comment-error"
              className="mt-1.5 text-xs text-red-600"
            >
              {error}
            </p>
          ) : (
            <p
              id="rejection-comment-hint"
              className="mt-1.5 text-xs text-slate-500"
            >
              A rejection reason is required. Maximum 500 characters.
            </p>
          )}
        </div>
      </form>
    </Modal>
  );
}
