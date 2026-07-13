"use client";

import { useMemo, useState } from "react";

import {
  INSTITUTION_TYPE_LABELS,
  type InstitutionType,
  type School,
} from "@/lib/types";

const select =
  "h-11 w-full rounded-lg border border-line bg-surface px-4 text-sm focus:border-accent focus:outline-none";

/**
 * State-first institution picker: choosing a state narrows the (long) national
 * list to a handful of campuses, grouped by institution type.
 */
export function SchoolPicker({
  schools,
  name = "school",
  defaultValue = "",
}: {
  schools: School[];
  name?: string;
  defaultValue?: string;
}) {
  const defaultSchool = schools.find((s) => s.slug === defaultValue);
  const [state, setState] = useState(defaultSchool?.state ?? "");

  const states = useMemo(
    () => [...new Set(schools.map((s) => s.state).filter(Boolean))].sort(),
    [schools]
  );

  const grouped = useMemo(() => {
    const visible = state ? schools.filter((s) => s.state === state) : schools;
    const groups = new Map<InstitutionType, School[]>();
    for (const school of visible) {
      const list = groups.get(school.institution_type) ?? [];
      list.push(school);
      groups.set(school.institution_type, list);
    }
    return [...groups.entries()];
  }, [schools, state]);

  return (
    <div className="grid grid-cols-2 gap-3">
      <label className="space-y-1.5 text-sm">
        <span className="text-muted">State</span>
        <select
          value={state}
          onChange={(e) => setState(e.target.value)}
          className={select}
        >
          <option value="">All states</option>
          {states.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <label className="space-y-1.5 text-sm">
        <span className="text-muted">Institution</span>
        <select name={name} defaultValue={defaultValue} className={select}>
          <option value="">Choose your institution</option>
          {grouped.map(([type, list]) => (
            <optgroup key={type} label={INSTITUTION_TYPE_LABELS[type]}>
              {list.map((school) => (
                <option key={school.slug} value={school.slug}>
                  {school.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
    </div>
  );
}
