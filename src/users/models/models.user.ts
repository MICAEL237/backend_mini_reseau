import prisma from "../../config/prisma.js";
import { userType } from "../schemas/register.js";

export class ModelUsers {
//   nom: string;
//   prenom: string | undefined;
//   #email: string;
//   role: string;
//   #password: string;
//   profil_picture: string | undefined;
//   constructor(users: userType) {
//     this.nom = users.nom;
//     this.prenom = users.prenom;
//     this.#email = users.email;
//     this.role = users.role;
//     this.#password = users.password;
//     this.profil_picture = users.profil_picture;
//   }

  static async ExistingUser(email: string){
    try {
        const user = await prisma.user.findFirst({
            where: {email: email},
            omit: {password: true}
        })

       return user
    } catch (error) {
        console.log("ExistingUser")
        
    }
  }

  static async regidter(user: userType){
    try {
        const createUser = await prisma.user.create(user)
    } catch (error) {
        
    }

 }



}
