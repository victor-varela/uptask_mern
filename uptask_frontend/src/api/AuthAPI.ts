import api from "@/lib/axios";
import {
  userSchema,
  type ConfirmToken,
  type ForgotPasswordForm,
  type NewPasswordForm,
  type RequestConfirmationCodeForm,
  type UserLoginForm,
} from "@/types";
import { isAxiosError } from "axios";

//Crear una cuenta
export async function createAccount(formData: UserLoginForm) {
  try {
    const { data } = await api.post<string>("/auth/create-account", formData);
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
    //si hay error de red o servidor
    throw error;
  }
}

//Confirmar cuenta- el type ConfirmToken un string | que necesita este endpoint el token-- va en formData
export async function confirmAccount(formData: ConfirmToken) {
  try {
    const { data } = await api.post<string>("auth/confirm-account", formData);
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
    //si hay error de red o servidor
    throw error;
  }
}

//Login
export async function login(formData: UserLoginForm) {
  try {
    const { data } = await api.post<string>("auth/login", formData);

    //la respuesta del controller es el JWT- lo seteamos en localStorage para usar en el Frontend
    localStorage.setItem("AUTH_TOKEN", data);
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
    //si hay error de red o servidor
    throw error;
  }
}

//Obtener nuevo codigo
export async function requestNewCode(formData: RequestConfirmationCodeForm) {
  try {
    const { data } = await api.post<string>("auth/request-code", formData);
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
    //si hay error de red o servidor
    throw error;
  }
}

//Reestablecer password
export async function requestNewPassword(formData: ForgotPasswordForm) {
  try {
    const { data } = await api.post<string>("auth/forgot-password", formData);
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
    //si hay error de red o servidor
    throw error;
  }
}

//Validar token para cambiar password

//espero recibir token que es de tipo objeto que tiene una propiedad token de tipo string = ConfirmToken hoverea para que veas
export async function validateToken(token: ConfirmToken) {
  try {
    const { data } = await api.post<string>("auth/validate-token", token);
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
    //si hay error de red o servidor
    throw error;
  }
}

export async function updatePassword(formData: NewPasswordForm) {
  try {
    const { data } = await api.post<string>(`auth/update-password/${formData.token}`, formData);
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
    //si hay error de red o servidor
    throw error;
  }
}

export async function getUser() {
  try {
    const { data } = await api.get("auth/user");
    //validamos la respuesta con zod usando el schema user
    const response = userSchema.safeParse(data);

    if (response.success) {
      return response.data;
    }

    //prevenimos error de servidor
    console.log(response.error); //para debug
    throw new Error("Error inesperado del servidor");
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
    //si hay error de red o servidor
    throw error;
  }
}

/**
 * En este archivo la mayoria de las fns devuelven un string por eso no hace falta un type en especial. getUser sí tiene una estructura definida que la validamos con zod | el type User a traves del userSchema..
 *
 *
 *
 *
 *
 */
