import api from "@/lib/axios";
import type { Project, TeamMemberForm } from "@/types";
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
 * 
 * 
 * 
 */