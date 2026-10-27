
const BasicFunctions = () => {

    const addTwoNumbers = (a: number, b: number): number => {

        return a + b;


    }

    return (
        <>
            <h3>Funciones</h3>
            <span>El resultado de sumar es {addTwoNumbers(2, 8)}</span>
        </>
    )
}

export default BasicFunctions;
