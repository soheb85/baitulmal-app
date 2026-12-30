"use client";

import { X } from "lucide-react";
import { Scanner } from "@yudiel/react-qr-scanner";

type QrScannerProps = { onScan: (value: string) => void; onClose: () => void };

// Full-screen camera view for ration card QR codes
export default function QrScanner({ onScan, onClose }: QrScannerProps) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 p-5 bg-black text-white">
      <button
        type="button"
        aria-label="Close scanner"
        onClick={onClose}
        className="absolute top-5 right-5 w-12 h-12 flex items-center justify-center rounded-full bg-white/20"
      >
        <X className="w-6 h-6" />
      </button>
      <div className="w-full max-w-sm aspect-square overflow-hidden rounded-2xl">
        <Scanner
          onScan={(codes) => codes[0]?.rawValue && onScan(codes[0].rawValue)}
          allowMultiple={true}
          scanDelay={2000}
          components={{ torch: true, onOff: false }}
        />
      </div>
      <p className="text-base text-center">Point the camera at the QR code on the ration card</p>
    </div>
  );
}
