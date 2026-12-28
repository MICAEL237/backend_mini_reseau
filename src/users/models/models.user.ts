import prisma from "../../config/prisma.js";
import { userType } from "../../auth/schemas/register.js";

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
        const createUser = await prisma.user.create({
            data: user
        })
        return createUser
    } catch (error) {
        console.log("create user", error)
        throw error
    }

 }

  static async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
    });
  }

  static async updatePassword(id: string, password: string) {
    return prisma.user.update({
      where: { id },
      data: { password },
      omit: { password: true },
    });
  }

  static async updateProfile(
    id: string,
    data: { nom?: string; prenom?: string; profil_picture?: string },
  ) {
    return prisma.user.update({
      where: { id },
      data,
      omit: { password: true },
    });
  }

  static async delete(id: string) {
    return prisma.user.delete({
      where: { id },
      omit: { password: true },
    });
  }


}
