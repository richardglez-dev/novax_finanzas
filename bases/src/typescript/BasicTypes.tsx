const BasicTypes = () => {
    const nombre = 'Richard';
    const powers: string[] = ['Richard', 'Gonzalez'];
    return (
        <>
            <div>
                Hola, bienvenido al curso

            </div>
            <div>
                {nombre}
            </div>

            <p>{powers.join(',')}</p>
        </>
    )
}

export default BasicTypes;