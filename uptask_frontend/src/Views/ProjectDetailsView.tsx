import { editProjectById } from "@/api/ProjectAPI";
import AddTaskModal from "@/components/task/AddTaskModal";
import EditTaskData from "@/components/task/EditTaskData";
import TaskList from "@/components/task/TaskList";
import ViewTaskModal from "@/components/task/ViewTaskModal";
import { useAuth } from "@/hooks/useAuth";
import { isManager } from "@/utils/policies";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { Navigate, useNavigate, useParams, Link } from "react-router-dom";

export const ProjectDetailsView = () => {
  //Leo el id con useParams
  const params = useParams();
  const projectId = params.projectId!; //es la forma de decirle a Ts que projectId existe-. ! y no romper la regla de los hooks de primero instanciar los useSomething y luego los if de guard= antes estaba const {projectId} = useParamas() if(!projectId) return p proyecto no encontrado p
  //Instancio useNavigate para inyectar en la URL datos | click en agregar tarea
  const navigate = useNavigate();
  //UseQuery  | GET para obtener los datos del proyecto

  const { data: user, isLoading: isUserLoading } = useAuth();

  const { data, isError, isLoading } = useQuery({
    queryKey: ["projectDetails", projectId],
    queryFn: () => editProjectById(projectId),
    retry: false,
  });

  // canEdit es un memo que escucha los cambios en useAuth y useQuery- y guarda en esta funcion un boolean que se pasa a taskList -> taskCard | tengo que agregar ? en las variables para que espere que se carguen
  const canEdit = useMemo(()=> data?.manager.toString() === user?._id.toString() ,[data, user])

  //Despues de los hooks van los guard
  if (isError) return <Navigate to={"/404"} />;
  if (isLoading && isUserLoading) return "Cargando...";
  
  
  if (data && user)
    return (
      <>
        <h1 className="text-5xl font-black">{data.projectName}</h1>
        <p className="text-2xl font-light text-gray-500 mt-5">{data.description}</p>
        {/* Muestro acciones si es Manager - uso mi hook - es mas elegante */}
        {isManager(data.manager, user._id) && (
          <nav className="my-5 flex gap-3">
            <button
              type="button"
              className="bg-purple-400 hover:bg-purple-500 px-10 py-3 text-white text-xl font-bold cursor-pointer transition-colors"
              onClick={() => navigate(location.pathname + "?newTask=true")}
            >
              Agregar Tarea
            </button>
            <Link
              className="bg-fuchsia-600 hover:bg-fuchsia-700 px-10 py-3 text-white text-xl font-bold cursor-pointer transition-colors"
              to={"team"}
            >
              Colaboradores
            </Link>
          </nav>
        )}
        {/* Lista de tareas | le mando por props  | le mando canEdit*/}
        <TaskList tasks={data.tasks} canEdit={canEdit} />

        {/* Modal para crear Tareas */}
        <AddTaskModal />
        {/* Componente para Obtener primero los datos de la tarea y desde ahi llamar al modal de edicion */}
        <EditTaskData />
        {/* Modal para Ver Tarea | Reacciona a la URL */}
        <ViewTaskModal />
      </>
    );
};

/**
 * La implementacion de useQuery es casi exacta a la de editprojectView--> llama a la misma api con el id. 
 * 
 * Nota que data no tiene autocompletado porque viene de ANY en la API.. eso se debe arreglar = const { data } = await api<Project>(`/projects/${id}`); el generics < aca va el type >
 * 
 * onClick={()=> navigate('?newTask=true')} esto inyecta ?addTask=true en la URL- ventaja: se puede compartir el enlace
 * Diferencia entre navigate => funcion y Navigate => componente: si estás escribiendo onClick={...}, onSuccess: () => {...}, o cualquier cosa dentro de llaves que se ejecuta como reacción a algo → navigate(). Si estás escribiendo un return de JSX (la parte visual del componente) → <Navigate />
 * 
 * // useNavigate() — reacción a una ACCIÓN del usuario
onSuccess: (data) => {
  toast.success(data);
  navigate("/");   // ← esto pasa DESPUÉS de que la mutación tuvo éxito,
}                    //   es una función ejecutándose en respuesta a un evento

// <Navigate /> — parte del render condicional
if (isError) return <Navigate to={"/404"} />;
// ← esto es directamente "qué debe mostrar el componente en este render"
//   no hay ningún evento de por medio, es una decisión de QUÉ RENDERIZAR
 * 

navigate(location.pathname + "?newTask=true")} esta linea usa location de la api nativa del window es una forma mas elegante de escribir navigate('?newTask=true') asi igual funciona pero de la otra forma es mas explicito que a la url actual agregale + suma este queryparam
*
 Esta vista muestra el proyecto y sus tareas.- Es el lugar natural para ello. 

 * OJO: el componente ViewTaskModal esta invocado acá y ese componente tiene dentro un useQuery- por lo tanto, siempre va a ejecutarse la consulta a la api A MENOS que modifiquemos la query con el nuevo truco del mago:  enabled:!!taskId | esto va dentro de la configuracion de useQuery ===>    
 const {data, isError, error} = useQuery({
         queryKey:["viewTask", taskId],
         queryFn: ()=> editTaskById({projectId, taskId}),
         enabled:!!taskId ==== AQUI
 
     })

 - Incluimos la feature de agregar colaboradores en esta vista: usamos un modal para agregar colaboradores al igual que hicimos para agregar tareas. Usamos Link porque user va a 'navegar' a la vista ProjectTeamView . el to={'team'} inyecta ese string al final de la URL actual por eso no hace falta escribir toda la ruta como esta en el router


 Restringimos a los colaboradores apra que agreguen tareas u otros colaboradores, solo el manager lo puede hacer. 

 Para restringir a los colaboradores para que edite o eliminen tareas se uso el enfoque de pasar por props una funcion que devuelve un boolean -> canEdit | si se hacia con un un populate cargaba mucho la app si hubieran muchas tareas por eso esta atado a un useMemo que escucha por cambios en data y user en este componente y luego se va pasando desde ProjectDetailsView -> TaskList-> TaskCard === ahi finalmente mostramos por el condicional los botones de eliminar y editar tarea.
 */
