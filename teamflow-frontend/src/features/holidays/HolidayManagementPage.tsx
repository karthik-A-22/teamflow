
import { useMemo, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarDays, Plus, Pencil, Power, X } from 'lucide-react';

import { holidaysApi } from './holidays.api';

import type {
  Holiday,
  CreateHolidayPayload,
} from '../../types/holidays.types';

import { calendarKeys } from '../../hooks/useCalendar';

const currentYear = new Date().getFullYear();

const formatDate = (date: string) => {
  const [year, month, day] = date.slice(0, 10).split('-').map(Number);

  return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const getDateKey = (date: string) => date.slice(0, 10);

const HolidayManagementPage = () => {
  const queryClient = useQueryClient();

  const [year, setYear] = useState(currentYear);
  const [showModal, setShowModal] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<Holiday | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const from = `${year}-01-01`;
  const to = `${year}-12-31`;

  const holidayQueryKey = ['holidays', year];

  const { data: holidays = [], isLoading, isError } = useQuery({
    queryKey: holidayQueryKey,
    queryFn: () => holidaysApi.getAll(from, to),
  });

  const refreshHolidayData = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['holidays'] }),
      queryClient.invalidateQueries({ queryKey: calendarKeys.all }),
    ]);
  };

  const createMutation = useMutation({
    mutationFn: holidaysApi.create,
    onSuccess: async () => {
      await refreshHolidayData();
      setShowModal(false);
      setEditingHoliday(null);
      setErrorMessage('');
    },
    onError: (error: any) => {
      setErrorMessage(
        error?.response?.data?.message ?? 'Unable to create holiday.',
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      holidayId,
      payload,
    }: {
      holidayId: string;
      payload: CreateHolidayPayload;
    }) => holidaysApi.update(holidayId, payload),
    onSuccess: async () => {
      await refreshHolidayData();
      setShowModal(false);
      setEditingHoliday(null);
      setErrorMessage('');
    },
    onError: (error: any) => {
      setErrorMessage(
        error?.response?.data?.message ?? 'Unable to update holiday.',
      );
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({
      holidayId,
      isActive,
    }: {
      holidayId: string;
      isActive: boolean;
    }) => holidaysApi.updateStatus(holidayId, isActive),
    onSuccess: refreshHolidayData,
  });

  const sortedHolidays = useMemo(
    () =>
      [...holidays].sort(
        (a, b) => getDateKey(a.date).localeCompare(getDateKey(b.date)),
      ),
    [holidays],
  );

  const activeCount = holidays.filter((holiday) => holiday.isActive).length;
  const inactiveCount = holidays.length - activeCount;

  const openCreateModal = () => {
    setEditingHoliday(null);
    setErrorMessage('');
    setShowModal(true);
  };

  const openEditModal = (holiday: Holiday) => {
    setEditingHoliday(holiday);
    setErrorMessage('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingHoliday(null);
    setErrorMessage('');
  };

  const handleSubmit = (payload: CreateHolidayPayload) => {
    setErrorMessage('');

    if (editingHoliday) {
      updateMutation.mutate({
        holidayId: editingHoliday._id,
        payload,
      });
    } else {
      createMutation.mutate(payload);
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CalendarDays className="h-6 w-6 text-indigo-600" />
            <h1 className="text-2xl font-bold text-slate-900">
              Holiday Management
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Manage organization holidays and optional holidays.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <Plus size={18} />
          Add Holiday
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div>
          <p className="text-sm font-medium text-slate-700">
            Select holiday year
          </p>

          <select
            value={year}
            onChange={(event) => setYear(Number(event.target.value))}
            className="mt-2 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          >
            {Array.from({ length: 7 }, (_, index) => currentYear - 2 + index).map(
              (value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ),
            )}
          </select>
        </div>

        <div className="flex gap-6">
          <div>
            <p className="text-xs text-slate-500">Total holidays</p>
            <p className="text-xl font-bold text-slate-900">
              {holidays.length}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Active</p>
            <p className="text-xl font-bold text-emerald-600">
              {activeCount}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Inactive</p>
            <p className="text-xl font-bold text-slate-500">
              {inactiveCount}
            </p>
          </div>
        </div>
      </div>

      {isLoading && (
        <div className="rounded-xl border bg-white p-12 text-center text-sm text-slate-500">
          Loading holidays...
        </div>
      )}

      {isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          Unable to load holidays. Please refresh and try again.
        </div>
      )}

      {!isLoading && !isError && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="font-semibold text-slate-900">
              Holidays for {year}
            </h2>
          </div>

          {sortedHolidays.length === 0 ? (
            <div className="p-12 text-center">
              <CalendarDays className="mx-auto h-10 w-10 text-slate-300" />

              <p className="mt-3 font-medium text-slate-700">
                No holidays added for {year}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Add your organization's holidays to get started.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Holiday</th>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Type</th>
                    <th className="px-5 py-3">Location</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {sortedHolidays.map((holiday) => (
                    <tr key={holiday._id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">
                          {holiday.name}
                        </p>
                        {holiday.description && (
                          <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                            {holiday.description}
                          </p>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {formatDate(holiday.date)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            holiday.type === 'PUBLIC'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-orange-50 text-orange-700'
                          }`}
                        >
                          {holiday.type === 'PUBLIC' ? 'Public' : 'Optional'}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {holiday.location || 'Organization-wide'}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            holiday.isActive
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {holiday.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(holiday)}
                            title="Edit holiday"
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            disabled={statusMutation.isPending}
                            onClick={() =>
                              statusMutation.mutate({
                                holidayId: holiday._id,
                                isActive: !holiday.isActive,
                              })
                            }
                            title={holiday.isActive ? 'Deactivate' : 'Activate'}
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                          >
                            <Power size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {showModal && (
        <HolidayFormModal
          holiday={editingHoliday}
          saving={isSaving}
          errorMessage={errorMessage}
          onClose={closeModal}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
};

interface HolidayFormModalProps {
  holiday: Holiday | null;
  saving: boolean;
  errorMessage: string;
  onClose: () => void;
  onSubmit: (payload: CreateHolidayPayload) => void;
}

const HolidayFormModal = ({
  holiday,
  saving,
  errorMessage,
  onClose,
  onSubmit,
}: HolidayFormModalProps) => {
  const [name, setName] = useState(holiday?.name ?? '');
  const [date, setDate] = useState(
    holiday ? getDateKey(holiday.date) : `${currentYear}-01-01`,
  );
  const [type, setType] = useState<'PUBLIC' | 'OPTIONAL'>(
    holiday?.type ?? 'PUBLIC',
  );
  const [location, setLocation] = useState(holiday?.location ?? '');
  const [description, setDescription] = useState(
    holiday?.description ?? '',
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    onSubmit({
      name: name.trim(),
      date,
      type,
      ...(location.trim() ? { location: location.trim() } : {}),
      ...(description.trim() ? { description: description.trim() } : {}),
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
      <div className="my-auto w-full max-w-lg rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">
            {holiday ? 'Edit Holiday' : 'Add Holiday'}
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {errorMessage && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {errorMessage}
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Holiday name *
            </label>

            <input
              required
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Independence Day"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Date *
            </label>

            <input
              type="date"
              required
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Holiday type *
            </label>

            <select
              value={type}
              onChange={(event) =>
                setType(event.target.value as 'PUBLIC' | 'OPTIONAL')
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            >
              <option value="PUBLIC">Public Holiday</option>
              <option value="OPTIONAL">Optional Holiday</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Location
            </label>

            <input
              maxLength={100}
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Optional location"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Description
            </label>

            <textarea
              rows={3}
              maxLength={500}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Additional details (optional)"
              className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || !name.trim() || !date}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? 'Saving...' : holiday ? 'Save Changes' : 'Add Holiday'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HolidayManagementPage;
