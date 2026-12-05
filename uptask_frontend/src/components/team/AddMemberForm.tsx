import { useForm } from "react-hook-form";
import { useParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import ErrorMessage from "../ErrorMessage";
import type { TeamMemberForm } from "@/types";
import { findUserByEmail } from "@/api/TeamAPI";
import { SearchResult } from "./SearchResult";

export default function AddMemberForm() {
  const initialValues: TeamMemberForm = {
    email: "",
  };
  const params = useParams();
  const projectId = params.projectId!;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: initialValues });

  const mutation = useMutation({
    mutationFn: findUserByEmail,
  });

  const handleSearchUser = async (formData: TeamMemberForm) => {
    //armamos el objeto data porque mutate recibe 1 solo parametro
    const data = { projectId, formData };
    //hacemos la mutacion a traves de mutation.mutate
    mutation.mutate(data);
  };

  const resetData = ()=>{
    //reset de useForm
    reset()
    //reset de useMutation
    mutation.reset()
  }

  return (
    <>
      <form className="mt-10 space-y-5" onSubmit={handleSubmit(handleSearchUser)} noValidate>
        <div className="flex flex-col gap-3">
          <label className="font-normal text-2xl" htmlFor="name">
            E-mail de Usuario
          </label>
          <input
            id="name"
            type="text"
            placeholder="E-mail del usuario a Agregar"
            className="w-full p-3  border-gray-300 border"
            {...register("email", {
              required: "El Email es obligatorio",
              pattern: {
                value: /\S+@\S+\.\S+/,
                message: "E-mail no válido",
              },
            })}
          />
          {errors.email && <ErrorMessage>{errors.email.message}</ErrorMessage>}
        </div>

        <input
          type="submit"
          className=" bg-fuchsia-600 hover:bg-fuchsia-700 w-full p-3  text-white font-black  text-xl cursor-pointer"
          value="Buscar Usuario"
        />
      </form>
      {/* Pintamos lo que devuelve la mutacion - por eso mutation y no solo mutate */}
      <div className="mt-10">
        {mutation.isPending && <p className="text-center">cargando...</p>}
        {/* Renderizamos un componente para mostar la busqueda- le paso user */}
        {mutation.data && <SearchResult user={mutation.data} reset={resetData} />}
      </div>
    </>
  );
}

/**
 *  Introducimos un nuevo concepto -- mutation -- porque este formulario envia un dato: email y a diferencia de los otros forms que damos un mensaje de exito, la api nos DEVULEVE DATOS que quermos mostrar/listar en la UI por eso usamos mutation y NO mutate. Mutation devuelve el objeto de toda la mutacion y ahi viven esos datos que devuelve la api. En mutation obtenemos el resultado de una consulta cuando hacemos una mutacion.. en mutate solo envia los datos. mutate es un metodo DENTRO de mutation-
 *
 * Una vez que tenemos lo que DEVUELVE una mutacion lo podemos pintar en la UI
 *
 * mutation.isPending | mutation.error | mutation.data --> vienen siendo los onEror | isLoading | onSucces cuando usamos mutate-- pero eso lo haciamos para mandar un TOAST -- ahora lo queremos IMPIRIMIR EN LA UI -- por eso usamos mutation.isPending- error- data -  en un el JSX-- . Usamos un componente para mostar los datos del colaborador, cosa de estilo del profe, para modularizar
 *
 * resetData--> limpia el form y el resultado de la mutacion desde aca pero la invoca el HIJO SearchResult.tsx por eso la envio por props
 *
 *
 *
 *
 */
