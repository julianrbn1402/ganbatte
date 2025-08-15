
export interface Report {
  id: string;
  tanggal: string; // YYYY-MM-DD
  jam: string;
  unit: string;
  hmAwal: number;
  hmAkhir: number;
  pindahFront: number; // in minutes
  pindahLayer: number; // in minutes
  hmProduktif: number;
  efisiensiKerja: number; // in percentage
  remarks: string;
}

export interface MfMicroReport {
    id: string;
    tanggal: string;
    jumlahHd: number;
    servingTime: number; // in minutes
    cycleTimeHd: number; // in minutes
    mfMicro: number;
}
