const ObjectLiterals = () => {
    interface personas {
        edad: number,
        nombre: string,
        Actividad: string;
        NumeroCasa: number;
        Direccion?: Direccion;
    }

    interface Direccion {
        ciudad: String;
        Barrio: String;
    }

    const personas = {

        edad: 39,
        nombre: 'Richard',
        Actividad: 'Programador',
        NumeroCasa: 13,
        Direccion: {
            ciudad: 'Asunción',
            Barrrio: 'San Pablo',
        }

    };

    return (
        <>
            <h3>Objetos Literales</h3>

            <pre>{JSON.stringify(personas, null, 2)}</pre>
        </>
    )
}

export default ObjectLiterals
