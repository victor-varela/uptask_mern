import { getProjectTeam, removeUserFromProject } from "@/api/TeamAPI";
import AddMemberModal from "@/components/team/AddMemberModal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams, Navigate } from "react-router-dom";
import { Fragment } from "react";
import { Menu, MenuButton, MenuItem, MenuItems, Transition } from "@headlessui/react";
import { EllipsisVerticalIcon } from "@heroicons/react/20/solid";
import { toast } from "react-toastify";

export const ProjectTeamView = () => {
  const navigate = useNavigate();
  const params = useParams();
  const projectId = params.projectId!; //para que Ts no se queje !
  const queryClient = useQueryClient();

  //useQuery para GET obtener los colaboradores
  const { data, isLoading, isError } = useQuery({
    queryKey: ["projectTeam", projectId],
    //la api fn lleva un argumento por eso es arrow | projectId se usa para la url
    queryFn: () => getProjectTeam(projectId),
    retry: false,
  });

  //eliminar colaborador - mutate
  const { mutate } = useMutation({
    mutationFn: removeUserFromProject,
    onError: error => {
      toast.error(error.message);
    },
    onSuccess: data => {
      //refrescamos /reFetch otro fecth state usando invalidateQueries
      queryClient.invalidateQueries({ queryKey: ["projectTeam", projectId] });
      toast.success(data);
    },
  });

  if (isLoading) return "Cargando...";
  if (isError) return <Navigate to={"/404"} />;

  if (data)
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
        {/* listamos el equipo */}
        <h2 className="text-5xl font-black my-10">Miembros actuales</h2>
        {data.length ? (
          <ul role="list" className="divide-y divide-gray-100 border border-gray-100 mt-10 bg-white shadow-lg">
            {data?.map(member => (
              <li key={member._id} className="flex justify-between gap-x-6 px-5 py-10">
                <div className="flex min-w-0 gap-x-4">
                  <div className="min-w-0 flex-auto space-y-2">
                    <p className="text-2xl font-black text-gray-600">{member.name}</p>
                    <p className="text-sm text-gray-400">{member.email}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-x-6">
                  <Menu as="div" className="relative flex-none">
                    <MenuButton className="-m-2.5 block p-2.5 text-gray-500 hover:text-gray-900">
                      <span className="sr-only">opciones</span>
                      <EllipsisVerticalIcon className="h-9 w-9" aria-hidden="true" />
                    </MenuButton>
                    <Transition
                      as={Fragment}
                      enter="transition ease-out duration-100"
                      enterFrom="transform opacity-0 scale-95"
                      enterTo="transform opacity-100 scale-100"
                      leave="transition ease-in duration-75"
                      leaveFrom="transform opacity-100 scale-100"
                      leaveTo="transform opacity-0 scale-95"
                    >
                      <MenuItems className="absolute right-0 z-10 mt-2 w-56 origin-top-right rounded-md bg-white py-2 shadow-lg ring-1 ring-gray-900/5 focus:outline-none">
                        <MenuItem>
                          <button
                            type="button"
                            className="block px-3 py-1 text-sm leading-6 text-red-500"
                            onClick={() =>
                              window.confirm(`Confirmar eliminar a ${member.name} del proyecto?`) &&
                              mutate({ projectId, userId: member._id })
                            }
                          >
                            Eliminar del Proyecto
                          </button>
                        </MenuItem>
                      </MenuItems>
                    </Transition>
                  </Menu>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-center py-20">No hay miembros en este equipo</p>
        )}

        {/* renderizamos el modal condiconal */}
        <AddMemberModal />
      </>
    );
};

/**
 * Esta vista tiene punto en comun con la de agregar tareas- usa un modal para agregar colaborador- usa params para tomar el projectId y navegar entre vistas. addMember es lo que lanza el modal -> en tareas era newTask
 *
 * Eliminar colaborador - usamos mutate-  por que? voy a cambiar algo en la DB voy a eliminar, eso es una mutacion- si fuera a consultar nada mas seria useQUery, que tambien lo hago en este componente. entonces voy a eliminar? entonces mutate- si uso mutate debo tener una api fn, etc,etc
 *
 * APlicamos invalidateQueries para refrescar los cambios.
 *
 *
 */
