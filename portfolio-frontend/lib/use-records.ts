"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { clientApi } from "./client-api";

export function useRecords<T extends { id: string }>(resource: string) {
  const path = `/api/bff/${resource}`;
  const [items, setItems] = useState<T[]>([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    clientApi<T[]>(path).then(records => {
      if (active) setItems(records);
    }).catch(error => {
      if (active) setError(error.message);
    }).finally(() => {
      if (active) setBusy(false);
    });
    return () => { active = false; };
  }, [path]);

  async function mutate(method: "POST" | "PATCH" | "DELETE", data?: unknown, id?: string) {
    setBusy(true);
    try {
      if (method === "POST") {
        const record = await clientApi<T>(path, method, data);
        setItems(current => [record, ...current]);
      } else if (method === "PATCH") {
        const record = await clientApi<T>(`${path}/${id}`, method, data);
        setItems(current => current.map(item => item.id === id ? record : item));
      } else {
        await clientApi(`${path}/${id}`, method);
        setItems(current => current.filter(record => record.id !== id));
      }
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save changes");
      return false;
    } finally {
      setBusy(false);
    }
  }

  return { items, busy, error, mutate };
}
