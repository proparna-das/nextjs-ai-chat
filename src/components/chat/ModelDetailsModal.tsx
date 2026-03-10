"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Info, Loader2, X } from "lucide-react";

export default function ModelDetailsModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [models, setModels] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const fetchDetails = async () => {
    setIsOpen(true);
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ollama/tags");
      const data = await res.json();
      if (data.models) {
        setModels(data.models);
      } else {
        throw new Error("Invalid response format");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to fetch model details from Ollama.");
    } finally {
      setIsLoading(false);
    }
  };

  const modalContent = isOpen ? (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gray-50/50">
          <h2 className="text-lg font-semibold text-neutral-800 flex items-center gap-2">
            <Info size={18} className="text-neutral-500" />
            Available Models
          </h2>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 rounded-md hover:bg-black/5 text-neutral-500 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 overflow-y-auto custom-scrollbar flex-1 bg-white">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3 text-neutral-500">
              <Loader2 className="animate-spin" size={28} />
              <p className="text-sm font-medium tracking-wide">
                Loading model details...
              </p>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center py-8 text-red-500 font-medium text-sm bg-red-50 rounded-lg">
              {error}
            </div>
          ) : models.length > 0 ? (
            <div className="grid gap-4">
              {models.map((model: any, index: number) => (
                <div
                  key={index}
                  className="border border-gray-100 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow bg-gray-50/30"
                >
                  <h3 className="font-semibold text-base text-neutral-800 mb-3 border-b border-gray-100 pb-2">
                    {model.name}
                  </h3>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[13px]">
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Size:</span>
                      <span className="font-medium text-neutral-700">
                        {(model.size / 1024 / 1024 / 1024).toFixed(2)} GB
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Parameter Size:</span>
                      <span className="font-medium text-neutral-700">
                        {model.details?.parameter_size || "Unknown"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Family:</span>
                      <span className="font-medium text-neutral-700">
                        {model.details?.family || "Unknown"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Format:</span>
                      <span className="font-medium text-neutral-700 uppercase">
                        {model.details?.format || "Unknown"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Quantization:</span>
                      <span className="font-medium text-neutral-700">
                        {model.details?.quantization_level || "None"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Modified:</span>
                      <span className="font-medium text-neutral-700 truncate min-w-0" title={model.modified_at}>
                        {new Date(model.modified_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center py-8 text-neutral-500 text-sm">
              No models found.
            </div>
          )}
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      <button
        onClick={fetchDetails}
        className="flex items-center gap-1.5 text-[11px] font-medium px-2 py-1 rounded bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors ml-2 shadow-sm"
      >
        <Info size={12} />
        Model Details
      </button>

      {mounted && typeof document !== "undefined" && createPortal(modalContent, document.body)}
    </>
  );
}
