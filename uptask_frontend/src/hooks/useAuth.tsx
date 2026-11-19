import { getUser } from "@/api/AuthAPI"
import { useQuery } from "@tanstack/react-query"


export const useAuth = ()=>{
    const {data, isError, isLoading} = useQuery({
        queryKey:["user"],
        queryFn: getUser,
        retry:1,
        refetchOnWindowFocus:false
    })

    return{
        data,
        isError,
        isLoading
    }
}


/**
 * 
 * retry:1, --->  para que no tarde tanto en hacer la query
    refetchOnWindowFocus:false ----> para que NO haga refetch si user cambia de pestaña en el navegador
 * 
    Este hook lo pego en AppLayout porque TODO lo que muestro debe ser a los user autenticados y ese layout cubre TODA la APP. ahi vive todo.. es un state..
 * 
 * 
 * 
 */