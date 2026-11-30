import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppLayout } from "./Layouts/AppLayout";
import DashboardView from "./Views/DashboardView";
import CreateProjectView from "./Views/CreateProjectView";
import EditProjectView from "./Views/EditProjectView";
import { ProjectDetailsView } from "./Views/ProjectDetailsView";
import AuthLayout from "./Layouts/AuthLayout";
import LoginView from "./Views/auth/LoginView";
import RegisterView from "./Views/auth/RegisterView";
import ConfirmAccountView from "./Views/auth/ConfirmAccountView";
import RequestNewCodeView from "./Views/auth/RequestNewCodeView";
import ForgotPasswordView from "./Views/auth/ForgotPasswordView";
import NewPasswordView from "./Views/auth/NewPasswordView";
import { ProjectTeamView } from "./Views/ProjectTeamView";

export default function Router() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Esta ruta tiene AppLayout | Esta ruta tiene el rol de agrupar a pesar que es Route-singular */}
        <Route element={<AppLayout />}>
              {/* Cuando visite '/' renderiza DashboardView que es index-hay un solo indice por grupo de rutas- */}
              <Route path="/" element={<DashboardView />} index />
              {/* Cuando visite '/projects/create' renderiza CreateProjectView */}
              <Route path="/projects/create" element={<CreateProjectView />} />
              {/* Ver proyecto */}
              <Route path="projects/:projectId" element={<ProjectDetailsView />} />
              {/* Editar */}
              <Route path="/projects/:projectId/edit" element={<EditProjectView />} />
              {/*Agregar Colaboradores */}
              <Route path="/projects/:projectId/team" element={<ProjectTeamView />} />
        </Route>
        {/* Ruta para Login / Auth */}
        <Route element={<AuthLayout />}>
          {/* Cuando visite /auth/login renderiza LoginView */}
          <Route path="/auth/login" element={<LoginView />} />
          {/* Cuando visite /register voy a crear un usuario */}
          <Route path="/auth/register" element={<RegisterView />} />
          {/* cuando visite confirm-account ingresa el codigo que enviamos por mail el token */}
          <Route path="/auth/confirm-account" element={<ConfirmAccountView />} />
          {/* obtener nuevo codigo- token- reenviar codigo */}
          <Route path="/auth/request-code" element={<RequestNewCodeView />} />
          {/* solicitar  reestablecer password */}
          <Route path="/auth/forgot-password" element={<ForgotPasswordView />} />
          {/* obtener nuevo password | accede desde el mail de confirmacion*/}
          <Route path="/auth/new-password" element={<NewPasswordView />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

/**
 * Armamos un router. El router tiene browserRouter, Routes (plural par agrupar rutasssssss) y Route(la ruta en si). Por ser una app grande vamos a tener Layouts diferentes y nos conviene ya por cada ruta renderizar los layouts, por eso los inyectamos con element={<Layout/>} para que tengan un mismo diseño. Fijate que el layout esta en Route - singular- y dentro de esa ruta van y pueden haber otra ruta - singular. Si un componente tiene hijos debe llevar OUTLET para que AHI se inyecten.
 *
 * Agregamos los layouts y las views donde corresponden.
 *Este es el ejemplo que esta en la documentacion es bien claro:


 <Routes>
  <Route index element={<Home />} />
  <Route path="about" element={<About />} />

  <Route element={<AuthLayout />}>
    <Route path="login" element={<Login />} />
    <Route path="register" element={<Register />} />
  </Route>

  <Route path="concerts">
    <Route index element={<ConcertsHome />} />
    <Route path=":city" element={<City />} />
    <Route path="trending" element={<Trending />} />
  </Route>
</Routes>


 * Este Router lo llamamos en main.tsx | ahi empieza el juego.
 * 
 * La pelota SIEMPRE VIENE POR ACA: Empieza el CRUD- en ese orden. Primero CREAR- Esta app administra Proyectos (que tienen tareas) 
 *  EIDTAR: agregamos la ruta con la variable que vamos a leer luego en el componente EditProjectView (/:projectId)
 *
 *
 *
 */
