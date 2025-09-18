
export function ProductRow({ product,addtocard }) {
    const style = product.stock === "true" ? undefined : { color: 'black' };
  
    return (
      <tr>
        <td style={style}>{product.nom}</td>
        <td style={style}>{product.prix}</td>
        <td >
        <img src={product.image} style={{ width: '100px', height: '100px', objectFit: 'contain' }} />

        </td>
        <td>
          <button className="buy" onClick={() => addtocard(product)}>
            🛒
          </button>
        </td>
      </tr>
    );
  }
  

  