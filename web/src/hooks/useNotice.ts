"use client";

import toast from "react-hot-toast";

type Notice = {
  type: "success" | "error";
  text: string;
};

export function useNotice(): [
  null,
  (notice: Notice | null) => void,
] {
  const setNotice = (notice: Notice | null) => {
    if (!notice) return;
    toast[notice.type](notice.text);
  };

  return [null, setNotice];
}
