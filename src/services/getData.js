async function getData() {
    const url ="";
    try{
        const response = await fetch(url);
        if(!response){
            throw new Error(`Response status: ${response.status} `);
        }

        const result = await response.json();
    console.log(result)
    } catch (error){
        console.log(error.message)
    }
    
    
}