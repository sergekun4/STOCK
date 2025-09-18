import './appli.css';

export function Newproduct({product}) {


    {
        return <>
        
            <div className='pop'>
              <div className='popte'>
                <h3>{product.nom}</h3>
                <button>❤️</button>
              </div>

              <div className='popimg'>
              <img src={product.image} />
              </div>

              <div className='popbuy'>
                <h4>buy</h4>
                <button  onClick={() => alert(`Vous avez acheté : ${product.nom}`)}>🛒</button>
              </div>

             </div> 
        
        </>
    }

}