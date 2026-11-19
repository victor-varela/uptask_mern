import { request, response, Router } from "express";
import { AuthController } from "../controllers/AuthController";
import { body, param } from "express-validator";
import { handlerInputErrors } from "../middleware/validation";
import { authenticate } from "../middleware/auth";

const router = Router();

//Crear cuenta
router.post(
  "/create-account",
  body("name").notEmpty().withMessage("El nombre es obligatorio"),
  body("email").toLowerCase().isEmail().withMessage("Email no valido"),
  body("password").isLength({ min: 8 }).withMessage("El password debe tener minimo 8 caracteres"),
  body("password_confirmation").custom((value, {req})=>{
    if(value !== req.body.password){
        throw new Error("El password no coincide")
    }
    return true
  }),
  handlerInputErrors,
  AuthController.createAccount,
);

//Confirmar cuenta
router.post("/confirm-account",
    body("token").notEmpty().withMessage("El token es obligatorio"),
    handlerInputErrors,
    AuthController.confirmAccount
)

//Autenticar user | Login 
router.post("/login",
    body("email").toLowerCase().isEmail().withMessage("Email no es valido"),
    body("password").notEmpty().withMessage("El password es obligatorio"),
    handlerInputErrors,
    AuthController.Login
)

//Reenviar codigo
router.post("/request-code",
  body("email").toLowerCase().isEmail().withMessage("Email no valido"),
  handlerInputErrors,
  AuthController.requestConfirmationCode
)

//Solicitar Reestablecer password
router.post("/forgot-password",
  body("email").toLowerCase().isEmail().withMessage("Email no valido"),
  handlerInputErrors,
  AuthController.requestResetPassword
)

//Validar Token para reestablecer password
router.post("/validate-token",
  body("token").notEmpty().withMessage("El token es obligatorio"),
  handlerInputErrors,
  AuthController.validateToken
)

//Actualizar password | recibimos de url el token para usarlo en controller ---> asociarlo a user
router.post("/update-password/:token",
  param("token").isNumeric().withMessage("El token no es valido"),
  body("password").isLength({ min: 8 }).withMessage("El password debe tener minimo 8 caracteres"),
  body("password_confirmation").custom((value, {req})=>{
    if(value !== req.body.password){
        throw new Error("El password no coincide")
    }
    return true
  }),
  handlerInputErrors,
  AuthController.updatePasswordWithToken
)

//Obtener data de User para saber si esta autenticado o no | usamos authenticate para que verifique el jwt
router.get("/user",
  authenticate,
  AuthController.user
)
export default router;

/**
 * Los router los conectamos a la app desde server.. ahi los llamamos
 * Como esta ruta es nueva, nos da error de cors | -- creamos un nuevo script en package json dev:api con la variable o bandera --api y verificamos esa variable en la configuracion de cors, si estamos en modo desarrollo con api de prueba habilitamos el origin que en estas herramientas como postman, thunderclient, restclient es "undefined".
 *
 * Para crear una cuenta necestiamos name, email, password, esto lo validamos ANTES de que entre al endpoint con express validator (la fn body). todo eso lo recuperamos desde el body de la request.
 *
 * la funcion custom() de express validator permite recuperar el value, es decir, el input y con req accedemos a las propiedades que queramos del body, en este caso comparo el value de password_confirmation con password para validar que sean iguales. IMPORTANTE el return true en la comprobacion de la fn custom para que vaya al siguiente middleware el codigo.
 *
 */
