import { z } from "zod";

//Auth & User - Estos son los datos que se manejan en create-account | esos datos VAN hacia la api y esto nos sirve para tiparlos | nos apoyamos en el schema para generar el type Auth y de este type Auth usamos Pick para crear el type UserLoginForm.. que es lo que vamos a usar en LoginView.tsx | authSchema es lo mas general en el mundo de los datos de auth --> con Pick tomamos "pickeamos" lo que queremos.
const authSchema = z.object({
  name: z.string(),
  email: z.email(),
  password: z.string(),
  password_confirmation: z.string(),
  token: z.string(),
});

type Auth = z.infer<typeof authSchema>;
export type UserLoginForm = Pick<Auth, "email" | "password">;
//Creamos type para el registro de usarios => que necesita? name, email, password y confirmation_password
export type UserRegistrationForm = Pick<Auth, "name" | "email" | "password" | "password_confirmation">;
//Creamos type para validacion de token
export type ConfirmToken = Pick<Auth, "token">;
//Creamos type para reenvio de codigo
export type RequestConfirmationCodeForm = Pick<Auth, "email">;
//Creamos type para formulario forgot-password
export type ForgotPasswordForm = Pick<Auth, "email">;
//Creamos type para formulario de newPassword
export type NewPasswordForm = Pick<Auth, "password" | "password_confirmation" | "token">;

//User - creamos schema user para la validacion de usuario logeado- Nos apoyamos en authSchema y con pick 'pickeamos' lo que queremos para no repetir codigo
export const userSchema = authSchema
  .pick({
    name: true,
    email: true,
  })
  .extend({ _id: z.string() });

//este type lo usamos en authAPI - getUser- es el type de la respuesta de la api
export type User = z.infer<typeof userSchema>;


/** Projects */
//Declaramos el schema que sabemos que vamos a usar para las consultas con axios a la API-- las respuestas-- | agrego manager al schema

export const projectSchema = z.object({
  _id: z.string(),
  projectName: z.string(),
  clientName: z.string(),
  description: z.string(),
  manager: z.string()
});

//Creamos schema para DasboardView--> vamos a validar que la api nos devuelve un ARRAY con los campos y los types correctos | agregamos manager al schema para saber si puede editar | eliminar proyectos en dashboardView -> viene de previa actualizacion de projectSchema
export const dashboardViewSchema = z.array(
  projectSchema.pick({
    _id: true,
    projectName: true,
    clientName: true,
    description: true,
    manager: true
  }),
);

export type Project = z.infer<typeof projectSchema>;
export type ProjectFormData = Pick<Project, "clientName" | "projectName" | "description">;

/*Task*/
/**
 * Hacemos lo mismo que con projects- CONTRATO DE DATOS== la forma que ESPERO recibir de la API- luego los types derivados- Herramienta ZOD para la validacion del cliente, mejor UX/UI- ¿como son los datos que espero recibir de Task? lo veo en el backend. src/models/taks ahi esta la FORMA de Task en el schema.- a diferencia del schema del backend aca le agregamos el campo id ¿por que? porque en el backend el schema se usa para el modelo, el modelo cuando es usado en el controller y crea una tarea, mongoose crea ahi su id | LO MISMO CON EL ID EN PROJECTS, es la misma razon. Entonces ese campo id se incorpora en el schema con mongoose pero aca en el front ya ese id existe por eso lo contemplamos en el schema. el status es un type distinto, lo tomamos ayudandonos del que hicimos en el backend
 */

//Creamos schema de la propiedad status=> Zod para validar la respuesta
export const taskStatusSchema = z.enum(["pending", "onHold", "inProgress", "underReview", "completed"]);

//Creamos schema para task=> Zod para validar respuesta- createdAt y updatedAt son fechas pero vienen como strings
export const taskSchema = z.object({
  _id: z.string(),
  name: z.string(),
  description: z.string(),
  project: z.string(),
  status: taskStatusSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
});

//Creamos type de task ==> Ts para que no se queje y me de autocompletado
export type Task = z.infer<typeof taskSchema>;
//Creamos type de taskFormData porque hay un formulario para crear tarea y definimos lo que vamos a requerir: nombre y descripcion de la tarea
export type TaskFormData = Pick<Task, "name" | "description">;





/* Team */
export const teamMemberSchema = userSchema.pick({
  name: true,
  email: true,
  _id: true,
});

//creamos el schema -- ahora el type a partir del schema-- siempre se repite --

export type TeamMember = z.infer<typeof teamMemberSchema>;

//creamos type para el formulario de agregar colaborador porque viene de AFUERA DEL CODIGO
export type TeamMemberForm = Pick<TeamMember, "email">;

//a partir del teamMemberSchema creamos otro schema en plurar teamMemebersSchema - un array de teamMember para los datos que traemos en getProjectTeam (la api fn) que valide la data de la API - esto nos sirve en la api fn para un safeParse
export const teamMembersSchema = z.array(teamMemberSchema);

/***
 * Importamos todo {z } de zod
 * OJO en Mongo, el id es type objectID pero cuando tengamos la respuesta en el cliente va a venir como string por eso se declara como string ese campo. Los otros campos, updatedAt, Task, etc.. los fuimos agregando despues pero eso ELEGIMOS el PICK como utility type y no el OMIT para inferrir el type.. con pick no tenemos que cambiar tanto el codigo a medida que agregamos campos al schema. Es decir, como ya SE que en el FORMULARIO para crear proyectos son ESOS campos, entonces yo los ELIJO / PICK..
 *
 * FIjate que por un lado hicimos el schema --> a partir de ese schema CREAMOS el TYPE con z.infer y creamos 2 types a partir del MISMO schema ya que cuando se crea un proyecto no tienes el id definido por eso el PICK y por eso 2 types con diferente nombre--> bellisimo...
 * Sintaxis de pick<unTYPE ya lo habia definido antes 'Project', 'campos' | >
 *
 * La definiicion del schema de dashboardView usa la base del schema de un project que habiamos escrito primero y 'elegimos' pick las propiedades que va a tomar de él.. son todas.. pero este schema es un ARRAY. por ello la necesidad de escribirlo. Esto lo vamos a usar en la llamada a la API en ProjectApi.ts ahi cuando recibimos la respuesta de la API, la pasamos por este schema y luego RETORNAMOS si todo esta bien
 *
 *
 * Para Task hacemos lo mismo "Generar el schema", el contrato de datos.- Un schema para valildacion con Zod, un type para Ts-- Entonces:1- definimos que COMO SON LOS DATOS, para ello creamos un schema-> ZOD valida con eso y 2- definimos el type de esos datos para que TS nos ayude con autocompletado, nos marque errores si los hay y no se queje. Esa es mas o menos la dinamica de schemas y types . Para projectSchema y taskSchema se agrega el campo id en el front a pesar de que en el back no lo haya definido porque ese id lo crea mongoose cuando se guarda en la DB y como el front CONSUME de la DB lo necesita para validar..
 *
 *
 * En auth & user: son schemas y types que se van armando a medida que Ts marca los errores. En LoginView si no esta tipado formData marca el error entonces ahi me pregunto : ¿qué forma tiene lo que llega a esa función? Tiene email y password, nada más. Y ahí aparece el tipo que armamos arriba, UserLoginForm, que es justo eso. Nos valemos de un schema para armar un type y un type para armar otro con un Pick, siempre tratando de evitar la repeticion y si algo crece se cambia en un solo lugar.
 *
 * Cuando vimos que hacia falta un campo nuevo en el schema de authSchema --> el token-- lo agregamos, le asignamos string y CREAMOS un nuevo type a partir de ese schema, siempre hay un schema general y luego types que pickean de ahí.. lo picotean... para tener custom types a medida que lo requerimos | en este caso el type Token
 *
 * Para Team, hacemos lo mismo. Creamos un type a partir de userSchema, lo pickeamos por si crece userSchema no me afecta en Team, ejemplo: agregamos un avatar a user -- eso no hace falta en Team por eso usamos Pick. Y tambien un type para el formulario de agregar colaborador porque sin eso Ts se queja... 
 * 
 *        Una regla práctica: si un valor viene de afuera de tu código (API, formulario, props), tipalo. Si lo creás vos adentro con un valor que TypeScript ya entiende, dejalo inferir.
 * ¿pero las props estan en mi codigo, no, entonces por que tiparlas?:
 * 
 * Tenés razón, y mi criterio estaba mal formulado. Las props no vienen de afuera de tu código, pero sí cruzan un límite: el que hay entre dos componentes.

Un componente es una función, y las props son sus parámetros. TypeScript no puede adivinar qué recibe NavMenu, porque lo puede llamar cualquier componente, desde cualquier lugar. Por eso, igual que tipás login(formData: UserLoginForm), tipás las props: NavMenu({ name }: NavMenuProps).

Tipar las props le sirve en dos direcciones:

Dentro de NavMenu, TypeScript sabe que name es un string, así que te autocompleta y te avisa si hacés algo inválido.
En el padre (AppLayout), te avisa si olvidás pasar name, o si pasás algo que no es un string. Por ejemplo, el error de {data} que tuviste habría sido más claro con <NavMenu name={data} />: TypeScript te hubiera dicho que un objeto no es un string.
 * 
 * Una forma mejor de decirlo, entonces: tipás todo lo que dos piezas de código intercambian y que una no puede deducir de la otra: componente padre e hijo, tu frontend y la API, una función y quien la llama.

La diferencia con los datos de la API es el tipo de garantía. Lo que viene de la API puede traer cualquier cosa en tiempo de ejecución, por eso lo validás con Zod. En cambio, las props las controlás vos en tu propio código, así que el tipo escrito alcanza, sin validación extra.
 *
 * En las query tipo GET-- vamos a necesitar un schema para hacer un safeParse- por eso definimos el schema de acuerdo a lo que SABEMOS que devuelve la API o lo que DEBERIA devolver la API- en getProjectTeam usamos ese schema (por ejemplo) tambien en las api fn que tengan un get y ese get traiga DATOS y no solo un texto para mostrar un toast. el projectTeam es un array de email, name, _id por eso hacemos el schema a partir de uno en SINGULAR a uno PLURAL | DE UN OBJECT A UN ARRAY DE OBJECTS |
 *
 *
 */
