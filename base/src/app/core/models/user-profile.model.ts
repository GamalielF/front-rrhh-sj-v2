export interface UserProfileItem {
  CODIGOUSUARIO?: string;
  NOMBRE?: string;
  IDENTIFICACION?: string;
  TELEFONO?: string;
  NOMBREROLES?: string | string[];
  SECUENCIAOFICINA?: number;
  OFICINA?: string;
  EMAIL?: string;
  FECHACREACION?: string;
  ESTATUS_USER?: number;
  [key: string]: unknown;
}

export interface UserProfileResponse {
  status?: string;
  message?: string;
  data?: UserProfileItem[];
  content?: UserProfileItem[];
  timestamp?: string;
  success?: boolean;
}