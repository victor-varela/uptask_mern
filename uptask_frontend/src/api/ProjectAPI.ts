import api from "@/lib/axios";
import { dashboardViewSchema, type Project, type ProjectFormData } from "@/types";
import { isAxiosError } from "axios";

export async function createProject(formData: ProjectFormData) {
  try {
    const { data } = await api.post("/projects", formData);
    return data;
  } catch (error) {
    //usamos la fn de axios para verificar si es un error de axios
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
    //si hay error de red o servidor
    throw error;
  }
}

export async function getProjects() {
  try {
    //para pasar el token en axios usamos el obj de configuracion / la forma que se envia es como luego se va a decodificar en el middleware authenticate--
    const { data } = await api("/projects");

    //validamos la respuesta-> uso el schema de dashboardView
    const response = dashboardViewSchema.safeParse(data);
    if (response.success) {
      return response.data;
    }
    //prevenimos error del servidor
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

export async function editProjectById(id: Project["_id"]) {
  try {
    const { data } = await api(`/projects/${id}`);
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
    //si hay error de red o servidor
    throw error;
  }
}
type UpdateProjectType = {
  projectId: Project["_id"];
  formData: ProjectFormData;
};
export async function updateProject({ projectId, formData }: UpdateProjectType) {
  try {
    const { data } = await api.put<string>(`/projects/${projectId}`, formData);
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
    //si hay error de red o servidor
    throw error;
  }
}

export async function deleteProject(id: Project["_id"]) {
  try {
    const { data } = await api.delete<string>(`/projects/${id}`);
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
    //si hay error de red o servidor
    throw error;
  }
}

/**
 * Antes esta funcion no retornaba nada PERO despues le metimos su return para llevar data a handleForm y saber que hay que avisar/notificar a user.
 * El console.log es asi porque asi es la forma de la respuesta de axios, cuando hay error lo obtenemos desde response.data.error--> ahi se queja Ts porque no sabe que es error 'error' is of type 'unknown'. El que sí sabe que tipo es error es AXIOS y axios tiene una funcion que evalua si es un error de axios, entonces USAMOS esa Fn y && verificamos que error.response tenga algo y de esa manera hacemos feliz a Ts : ) || entonces en la respuesta de la api podemos tener data o se va por el catch y tenemos error-- si va por error debemos verificar si es AxiosError para hacer feliz a Ts y && que error.response tenga algo-> si eso se cumple LANZO un nuevo error trow new Error que sabemos que esta en error.response.data.error--> eso lo vamos a pasar a la vista en la mutacion y ahi hacemos toast a error.message-< IMPORTANTE si no hacemos trow new Error, en la vista no va a ser tratado como tal, y no va a entrar al onError de la mutacion--< Faltaria escribir el else de if (isAxiosError()) porque puede haber un error de red o algo inesperado y nunca llege a ejectuar el onError o el onSuccess... ojo con eso.
 *
 * Para la Fn getProjects, usamos el schema de dashboardView para validar que la respuesta tiene los campos y los types correctos, eso elimina los any que teniamos en DashboardView.ts. nos aseguramos que pasen la validacion de ZOD y ahi Retornamos la respuesta ya validada a la vista. sintaxis===== dashboardViewSchema.safeParse(data) SAFEPARSE°°°
 *
 * Para editProjectById usamos lookup del type Project ==> editProjectById(id:Project['_id'])- la url es la MISMA que definimos en el BACKEND. las URLs de las funcines que llaman a la API son OBVIAMENTE las mismas que definimos en el Backend, me habia confundido y puse la URL del frontend en su lugar instead.
 *
 * getProjects es la única que devuelve una lista de datos que la vista tiene que dibujar, así que Zod garantiza que lleguen con los campos y tipos correctos (y elimina los any). Las demás solo devuelven un mensaje de texto (crear, actualizar, borrar), por lo que no hay estructura que validar; editProjectById sí devuelve un proyecto y podría validarse también.
 *
 * Las rutas de projects son rutas AUTORIZADAS- siempre van con el bearer token que en cada llamada a la api se puede escribir:
 *
 *          await api.get("/projects",{
 *                          headers:{
 *                              Authorization: `Bearer ${token}`
 *                                      }
 *                                   })
 *
 * PEEERO hay una forma de hacerlo SIN REPETIR el codigo: Interceptor de AXIOS==> hay 2 tipos request / response . Request interceptor es para acciones ANTES de la peticion HTTP y response es para DESPUES de la peticion. | Lo configuramos en src/lib -- donde esta el cliente axios que creamos.
 *
 * 
 * Cuando el backend devuelve datos--> objectos.. lo que sea ademas de un string o un mensaje 'creado' 'editado' 'borrado' etc.. HAY QUE VALIDAR.. por eso usamos ZOD en getProjects.. porque SABEMOS COMO SON LOS DATOS QUE VIENEN DE LA DB y usamos los schemas para parsearlos.. es una de las razones para tipar los datos.. saber COMO SON PARA VALIDARLOS CUANDO LOS BUSCAMOS. 
 *
 */
