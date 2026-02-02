package ec.edu.espe.clientes.repositories;

import ec.edu.espe.clientes.modelentities.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {

    boolean existsByIdentificacion(String identificacion);

    @Query(""" 
        SELECT c FROM Cliente c 
        WHERE lower(c.identificacion) LIKE lower(concat('%', :q, '%'))
           OR lower(c.nombres) LIKE lower(concat('%', :q, '%'))
           OR lower(c.apellidos) LIKE lower(concat('%', :q, '%'))
    """)
    List<Cliente> search(String q);
}
