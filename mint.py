from web3 import Web3
import json
import requests
import time

w3 = Web3(Web3.HTTPProvider("http://localhost:8545"))
account = w3.eth.accounts[0]
w3.eth.default_account = account

with open("dApp/src/NFTabi.json") as f:
    abi = json.load(f)

contract_address = "0x870526b7973b56163a6997bB7C886F5E4EA53638"  
contract = w3.eth.contract(address=contract_address, abi=abi)

search_terms = [
    "Modern", "Picasso", "Contemporary", "Oil Painting", "Sculpture", "Impressionism", "Abstract",
    "Palette", "Canvas", "Watercolor", "Expressionism", "Palette Knife", "Cubism", "Easel", "Fresco",
    "Pop Art", "Graffiti", "Dadaism", "Surrealism", "Engraving", "Ink", "Chiaroscuro", "Monet",
    "Portraiture", "Gouache", "Calligraphy", "Art Nouveau", "Fauvism", "Pointillism", "Collage",
    "Renaissance", "Realism", "Still Life", "Bronze", "Marble", "Landscape", "Carving", "Mosaic",
    "Mural", "Van Gogh", "Abstract Expressionism", "Printmaking", "Pastel", "Sgraffito", "Installation",
    "Glaze", "Hue", "Mondrian", "Ceramics", "Varnish",
]

for term in search_terms:
    print(f"\nSearching for: {term}")
    url = f"https://api.artic.edu/api/v1/artworks/search?q={term}&fields=id,title,image_id,artist_title,date_display&limit=3"
    
    try:
        response = requests.get(url, timeout=10).json()
        artworks = response.get("data", [])
    except Exception as e:
        print(f"Failed to fetch data for term '{term}': {e}")
        continue

    for art in artworks:
        title = art.get("title", "Untitled")
        artist = art.get("artist_title", "Unknown")
        year = art.get("date_display", "Unknown")
        style = term
        location = "Art Institute of Chicago"
        image_id = art.get("image_id", "")
        
        if not image_id:
            print(f" Skipping '{title}' — no image available.")
            continue

        image = f"https://www.artic.edu/iiif/2/{image_id}/full/843,/0/default.jpg"

        print(f" . Minting: {title} by {artist} ({year})")

        try:
            tx = contract.functions.mint(
                account,
                title,
                artist,
                year,
                style,
                location,
                image,
                [term]  #KEYWORD
            ).transact()
            receipt = w3.eth.wait_for_transaction_receipt(tx)
            new_id = contract.functions.nextTokenId().call() - 1
            print(f"Minted token ID: {new_id}")
        except Exception as e:
            print(f"Failed to mint {title}: {e}")


        time.sleep(1)
