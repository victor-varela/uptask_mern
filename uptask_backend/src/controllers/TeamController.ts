import type { Request, Response } from "express";
import User from "../models/User";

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
}

/**
 * El primer metodo es findMember
 *
 *
 *
 *
 *
 */
