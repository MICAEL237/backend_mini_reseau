import z from "zod";



export const UserSchema = z.object({
    nom: z.string().min(1, "veuillez saisir du texte").max(100, "texte supperieur a 100 caracteres"),
    prenom: z.string().min(1, "veuillez saisir du texte").max(255, "texte supperieur a 100 caracteres").optional(),
    email: z.email("email invalide"),
    role: z.enum(["client", "admin"]) ,
    profil_picture: z.string().optional() ,
    password: z.string().min(4, "mot de passe doit etre de minimum 4 carcateres") ,

})

export type  userType = z.infer< typeof UserSchema>




