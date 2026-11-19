import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

//configuramos un request interceptor para las rutas de projects ya que todas van con bearer token
api.interceptors.request.use(config => {
  //instanciamos token
  const token = localStorage.getItem("AUTH_TOKEN");

  //si existe token
  if (token) {
    //inyectamos token en el header
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;

/**
 * axios.create tiene un objeto de configuracion { } con baseURL que le vamos a asignar una variable de entorno para proteger los datos de la api-- esta variable de entorno le asignaos la url base del backend
 *
 * El interceptor adivina que hace? puede interceptar 2 cosas la request o la response- aca la usamos en la request para que CADA request sea interceptada e inyecte el token en el header. Este es un request interceptor | si quisieramos interceptar la respuesta seria un response interceptor jejeje
 *
 *
 *
 *
 *
 *
 *
 *
 *
 */
