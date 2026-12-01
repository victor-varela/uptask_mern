import AddMemberModal from "@/components/team/AddMemberModal";
import { Link, useNavigate, useParams } from "react-router-dom";

export const ProjectTeamView = () => {
  const navigate = useNavigate();
  const params = useParams();
  const projectId = params.projectId!; //para que Ts no se queje !

  return (
    <>
      <h1 className="text-5xl font-black">Administrar Equipo</h1>
      <p className="text-2xl font-light text-gray-500 mt-5">Administra los colaboradores de este proyecto</p>
      <nav className="my-5 flex gap-3">
        <button
          type="button"
          className="bg-purple-400 hover:bg-purple-500 px-10 py-3 text-white text-xl font-bold cursor-pointer transition-colors"
          onClick={() => navigate(location.pathname + "?addMember=true")}
        >
          Agregar Colaborador
        </button>
        <Link
          className="bg-fuchsia-600 hover:bg-fuchsia-700 px-10 py-3 text-white text-xl font-bold cursor-pointer transition-colors"
          to={`/projects/${projectId}`}
        >
          Volver a Proyecto
        </Link>
      </nav>

      {/* renderizamos el modal condiconal */}
      <AddMemberModal />
    </>
  );
};

/**
 * Esta vista tiene punto en comun con la de agregar tareas- usa un modal para agregar colaborador- usa params para tomar el projectId y navegar entre vistas. addMember es lo que lanza el modal -> en tareas era newTask
 *
 *
 *
 *
 *
 *
 */
