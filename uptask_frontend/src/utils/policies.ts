import type { Project, TeamMember } from "@/types"

export const isManager = (managerId: Project['manager'], userId:TeamMember['_id']) => managerId === userId
 



/**
 * Esta fn la usamos en dasboardView y ProjectDetailsView para verificar si es manager y mostara acciones segun corresponde --> editar, agregar, etc.. es para restringir acceso segun el rol de user. 
 * 
 * 
 * 
 * 
 */