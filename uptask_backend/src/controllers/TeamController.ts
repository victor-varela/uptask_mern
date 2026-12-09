import type { Request, Response } from "express";
import User from "../models/User";
import Project from "../models/Project";

export class TeamMemberController {
  static findMemberByEmail = async (req: Request, res: Response) => {
    try {
      const { email } = req.body;

      //find user
      const user = await User.findOne({ email }).select("id email name");

      if (!user) {
        const error = new Error("Usuario no encontrado");
        return res.status(404).json({ error: error.message });
      }

      return res.json(user);
    } catch (error) {
      console.log(error);
    }
  };

  static addMemberById = async (req: Request, res: Response) => {
    try {
      //recupero el id que viene del body
      const { id } = req.body;

      //busco user by id
      const user = await User.findById(id).select("id");

      //prevenir !user
      if (!user) {
        const error = new Error("Usuario no encontrado");
        return res.status(404).json({ error: error.message });
      }

      //prevenimos duplicados de user en el proyecto | toStirng porque son objectIds de mongo
      if (req.project.team.some(team => team.toString() === user._id.toString())) {
        const error = new Error("Usuario ya esta incluido en el proyecto");
        return res.status(409).json({ error: error.message });
      }

      //En este punto el codigo ya paso por el middleware validateProject- que tiene el projectId - ya sabe cual es el project y esta validado que exista- esto esta en el objeto Request el gran mago- por eso no tenemos que verificar el projectId y asignamos directamente el id de user al array de team

      //agregamos el id al array team de project gracias a req
      req.project.team.push(user._id);

      //guardamos en DB
      await req.project.save();

      return res.send("Usuario agregado correctamente");
    } catch (error) {
      console.log(error);
    }
  };

  static getProjectTeam = async(req: Request, res: Response)=>{
    try {
        //como el mago req tiene a project, accedemos al id desde ahi | no validamos si existe project porque eso ya lo hace el middleware antes de entrar al enpoint - validateProject
        const project = await Project.findById(req.project._id).populate({
            path:'team',
            select:'id name email'
        })

        //tengo el project- respondo con el team
        res.json(project.team)
        
    } catch (error) {
        console.log(error);
        
    }
  }

  static removeMemberById = async (req: Request, res: Response) => {
    const { userId } = req.params
    try {
      //prevenimos que id que recibo exista en el proyecto ANTES de eliminar- filtrar | la fomra para encontrar si usamos ! es la forma para saber que no existe. La fuente de verdad es el proyecto no que el usuario exista por eso no lo busco en User

      if (!req.project.team.some(teamMember => teamMember.toString() === userId)) {
        const error = new Error("El usuario no existe en el proyecto");
        return res.status(404).json({ error: error.message });
      }
      //filtramos--> siempre el delete es un .filter | no hace falta toString porque el id lo toma del request.body que ahi esta como string
      req.project.team = req.project.team.filter(teamMember => teamMember.toString() !== userId);

      //guardo
      await req.project.save();

      res.send("Usuario eliminado correctamente");
    } catch (error) {
      console.log(error);
    }
  };
}

/**
 * El primer metodo es findMember porque para agregar un colaborador primero tenemos que buscar en la DB a un User, capturarlo y luego AGREGARLO, capturarlo quiere decir tener sus datos en el frontend.. los traemos de la DB y luego pusheamos el Id al array team de project.
 *
 * Aca entra de nuevo el mago Request con el conjuro que hicimos en el middleware project.ts -> validateProject que se ejecuta en cada URL que tenga un "projectId" gracias al uso de router.param("projectId", validateProject) que esta en projectRoutes.ts Entonces usamos el poder del mago y escribimos en project gracias a que tenemos acceso a él desde request. --> req.project.
 *
 *
 * // getProjectTeam: tiene un detalle. El proyecto ya viene cargado en req.project,
// pero además nos interesan el name y el email de los colaboradores.
// project.team es un array de ids; para obtener esos datos agrego .populate()
// a la consulta (populate, sin la "d" de populated).
//
// .populate({ path: "team", select: "id name email" }) le dice a Mongoose:
// "traeme este proyecto y, en su propiedad 'team', reemplazá cada id por el
// usuario correspondiente, con solo estos campos".
//
// Cómo cruza internamente el id con el name y el email: gracias a
// ref: "User" en el schema de Project | en team escribimos ref:"User" ahi sabe donde esta. Mongoose hace una segunda consulta a la
// colección de usuarios, buscando los que tengan esos ids, y después reemplaza
// los ids del array por los documentos encontrados.
 *
 *
 *
 *
 */
