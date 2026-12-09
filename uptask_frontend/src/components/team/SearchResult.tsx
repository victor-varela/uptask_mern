import { addUserToProject } from "@/api/TeamAPI";
import type { TeamMember } from "@/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

type SearchResultProps = {
  user: TeamMember;
  reset: () => void;
};
export const SearchResult = ({ user, reset }: SearchResultProps) => {
  //extraemos projectId de params y ! para que no se queje Ts
  const params = useParams();
  const projectId = params.projectId!;
  //para invalidar la query y refrescar la UI
  const queryClient = useQueryClient()
  //para cerrar el modal
  const navigate = useNavigate();
  const { mutate } = useMutation({
    mutationFn: addUserToProject,
    onError: error => {
      toast.error(error.message);
    },
    onSuccess: data => {
      //invalidamos queryKey
      queryClient.invalidateQueries({queryKey:['projectTeam', projectId]})
      toast.success(data);
      reset();
      //el replace:true elimina lo utlimo de la URL y como la UI reacciona a la URL cierra el modal 'Replace the current entry in the history stack instead of pushing a new one'
      navigate(location.pathname, { replace: true });
    },
  });

  const handleClick = () => {
    //armamos el objeto para mutate, projecId se llama igual asi que no requiere la asignacion- id le asigno user._id
    const data = { projectId, id: user._id };
    mutate(data);
  };
  return (
    <>
      <h2 className="text-center font-bold mt-10">Resultado:</h2>
      <div className="flex justify-between items-center">
        <p>{user.name}</p>
        <button className=" hover:bg-purple-100 text-purple-600 cursor-pointer px-10 py-3 " onClick={handleClick}>
          Agregar al Proyecto
        </button>
      </div>
    </>
  );
};

/**
 *   la forma manual de las props es:  type SearchResultProps = {
  data: {
    name: string;
    email: string;
    _id: string;
  };
 * 
 *  El _id de user es lo que necesitamos para utilizar el controller addMemberById -  por eso es que lo tenemos en las props.
 * 
 * En este componente SI usamos mutate como lo veniamos haciendo en el resto --->> para mostrar los TOASTS onError, onSucces.. en el AddMemberForm usamo mutation (no mutate) porque queriamos el OBJETO COMPLETO de mutation para IMPRIMIR EN LA UI.. aca no es asi.
 * 
 * Para resetear el formulario 'el email' y el resultado de la mutacion 'los datos del usuario econtrado por email' usamos una funcion que RECIBIMOS del padre de este componente - resteData--> es una funcion que no retorna nada por eso su type es asi ()=> void, si hovereas te das cuenta tambien.
 * 
 */
