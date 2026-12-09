import api from "@/lib/axios";
import { teamMemberSchema, teamMembersSchema, type Project, type TeamMember, type TeamMemberForm } from "@/types";
import { isAxiosError } from "axios";

export async function findUserByEmail({
  projectId,
  formData,
}: {
  projectId: Project["_id"];
  formData: TeamMemberForm;
}) {
  try {
    const url = `projects/${projectId}/team/find`;

    const { data } = await api.post(url, formData);
    //la API devuelve los datos de user por eso valido con ZOD | despues ese user lo paso a otro componente que lo agrega al proyecto
    const response = teamMemberSchema.safeParse(data)
    if(response.success){
        return response.data
    }

    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
  }
}

export async function addUserToProject({ projectId, id }: { projectId: Project["_id"]; id: TeamMember["_id"] }) {
  try {
    const url = `projects/${projectId}/team`;
    const { data } = await api.post<string>(url, { id }); //{id} porque va el dato solo, no como la fn anterior que iba dentro de formData que YA es un Object
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
  }
}

export async function getProjectTeam(projectId: Project["_id"]) {
  try {
    const url = `projects/${projectId}/team`;
    const { data } = await api(url);
    //como esto es un GET- validamos la respuesta de la API - usamos el schema creado en types/index.ts
    const response = teamMembersSchema.safeParse(data);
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
  }
}
export async function removeUserFromProject({projectId, userId}: {projectId:Project['_id'], userId:TeamMember['_id']}) {

  try {
    const url = `projects/${projectId}/team/${userId}`;
    const { data } = await api.delete<string>(url);

    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
  }
}

/**
 * Para tipar los parametros de la funcion findUser me costó mucho... tiene 2 parametros: projectid y formdata --- entonces los capturo como objetos {projectId, formData} y luego los tipos : {projectId: Project['id] , formData: TeamMemberForm  } separados por ,
 *
 * Nota que estos enpoints apuntan a un projectId.. asi esta hecha la API, esta protegida por los projectId.. por eso los pasamos como parametros desde la UI-
 * En addUserToProject el id que pasamos al controller va dentro de un object porque asi lo espera el controller --->  
                        {
                            "id": "6ad4b4cd0095dafe039ed6b3"
                        }
*/

/**
 * Fijate que la Fn findUserByEmail tambien enviamos un email al controller pero no lo enviamos como objeto porque enviamos formData y si te fijas bien formData en su type es un OBJETO--- si enviaramos solo el mail seria {mail} o el nombre de la variable dentro de un objeto.
 *
 *
 *
 */
