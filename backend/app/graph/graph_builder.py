from app.database.neo4j import neo4j_conn
from app.graph.graph_validator import validate_graph

NODE_COORDINATES = [
    {"name": "USA", "lat": 38.9072, "lng": -77.0369, "location": "Washington, D.C., USA"},
    {"name": "China", "lat": 39.9042, "lng": 116.4074, "location": "Beijing, China"},
    {"name": "Japan", "lat": 35.6762, "lng": 139.6503, "location": "Tokyo, Japan"},
    {"name": "South Korea", "lat": 37.5665, "lng": 126.9780, "location": "Seoul, South Korea"},
    {"name": "India", "lat": 28.6139, "lng": 77.2090, "location": "New Delhi, India"},
    {"name": "Taiwan", "lat": 25.0330, "lng": 121.5654, "location": "Taipei, Taiwan"},
    {"name": "Netherlands", "lat": 52.3676, "lng": 4.9041, "location": "Amsterdam, Netherlands"},
    {"name": "ASML", "lat": 51.4208, "lng": 5.4050, "location": "Veldhoven, Netherlands"},
    {"name": "TSMC", "lat": 24.7736, "lng": 121.0110, "location": "Hsinchu, Taiwan"},
    {"name": "NVIDIA", "lat": 37.3708, "lng": -121.9675, "location": "Santa Clara, CA, USA"},
    {"name": "AMD", "lat": 37.3821, "lng": -121.9690, "location": "Santa Clara, CA, USA"},
    {"name": "Intel", "lat": 37.3875, "lng": -121.9635, "location": "Santa Clara, CA, USA"},
    {"name": "Samsung", "lat": 37.2554, "lng": 127.0545, "location": "Suwon, South Korea"},
    {"name": "Broadcom", "lat": 37.4023, "lng": -122.1476, "location": "Palo Alto, CA, USA"},
    {"name": "Qualcomm", "lat": 32.8998, "lng": -117.1965, "location": "San Diego, CA, USA"},
    {"name": "Microsoft", "lat": 47.6423, "lng": -122.1391, "location": "Redmond, WA, USA"},
    {"name": "Google", "lat": 37.4220, "lng": -122.0841, "location": "Mountain View, CA, USA"},
    {"name": "Amazon", "lat": 47.6225, "lng": -122.3365, "location": "Seattle, WA, USA"},
    {"name": "Meta", "lat": 37.4848, "lng": -122.1484, "location": "Menlo Park, CA, USA"},
    {"name": "Apple", "lat": 37.3346, "lng": -122.0090, "location": "Cupertino, CA, USA"},
    {"name": "Oracle", "lat": 30.2435, "lng": -97.7219, "location": "Austin, TX, USA"},
    {"name": "AWS", "lat": 39.0438, "lng": -77.4874, "location": "Ashburn, VA (us-east-1)"},
    {"name": "Azure", "lat": 36.6676, "lng": -78.3875, "location": "Boydton, VA (eastus)"},
    {"name": "Google Cloud", "lat": 41.2619, "lng": -95.8608, "location": "Council Bluffs, IA (us-central1)"},
    {"name": "Oracle Cloud", "lat": 33.4484, "lng": -112.0740, "location": "Phoenix, AZ (us-phoenix-1)"},
    {"name": "OpenAI", "lat": 37.7623, "lng": -122.4148, "location": "San Francisco, CA, USA"},
    {"name": "Anthropic", "lat": 37.7879, "lng": -122.3976, "location": "San Francisco, CA, USA"},
    {"name": "Cohere", "lat": 43.6532, "lng": -79.3832, "location": "Toronto, Canada"},
    {"name": "Meta AI", "lat": 40.7306, "lng": -73.9866, "location": "New York, NY, USA"},
    {"name": "Mistral", "lat": 48.8566, "lng": 2.3522, "location": "Paris, France"},
    {"name": "xAI", "lat": 35.1495, "lng": -90.0490, "location": "Memphis, TN, USA"},
]

def seed_graph():

    with neo4j_conn.driver.session() as session:

        # ==========================
        # COUNTRIES
        # ==========================

        session.run("""
        MERGE (:Country {name:'USA',
            aliases:['usa','united states','united states of america']})

        MERGE (:Country {name:'China',
            aliases:['china']})

        MERGE (:Country {name:'Japan',
            aliases:['japan']})

        MERGE (:Country {name:'South Korea',
            aliases:['south korea','korea']})

        MERGE (:Country {name:'India',
            aliases:['india']})

        MERGE (:Country {name:'Taiwan',
            aliases:['taiwan']})

        MERGE (:Country {name:'Netherlands',
            aliases:['netherlands','holland']})
        """)

        # ==========================
        # CLOUD PROVIDERS
        # ==========================

        session.run("""
        MERGE (:CloudProvider {
            name:'AWS',
            aliases:['aws','amazon web services']
        })

        MERGE (:CloudProvider {
            name:'Azure',
            aliases:['azure','microsoft azure']
        })

        MERGE (:CloudProvider {
            name:'Google Cloud',
            aliases:['google cloud','gcp']
        })

        MERGE (:CloudProvider {
            name:'Oracle Cloud',
            aliases:['oracle cloud','oci']
        })
        """)

        # ==========================
        # AI COMPANIES
        # ==========================

        session.run("""
        MERGE (:AICompany {
            name:'OpenAI',
            aliases:['openai','open ai']
        })

        MERGE (:AICompany {
            name:'Anthropic',
            aliases:['anthropic']
        })

        MERGE (:AICompany {
            name:'Cohere',
            aliases:['cohere']
        })

        MERGE (:AICompany {
            name:'Meta AI',
            aliases:['meta ai']
        })

        MERGE (:AICompany {
            name:'Mistral',
            aliases:['mistral']
        })

        MERGE (:AICompany {
            name:'xAI',
            aliases:['xai']
        })
        """)

        # ==========================
        # SEMICONDUCTORS
        # ==========================

        session.run("""
        MERGE (:Semiconductor {name:'ASML'})
        MERGE (:Semiconductor {name:'TSMC'})
        MERGE (:Semiconductor {name:'NVIDIA'})
        MERGE (:Semiconductor {name:'AMD'})
        MERGE (:Semiconductor {name:'Intel'})
        MERGE (:Semiconductor {name:'Samsung'})
        MERGE (:Semiconductor {name:'Broadcom'})
        MERGE (:Semiconductor {name:'Qualcomm'})
        """)

        # ==========================
        # TECH COMPANIES
        # ==========================

        session.run("""
        MERGE (:TechCompany {
            name:'Microsoft',
            aliases:['microsoft']
        })

        MERGE (:TechCompany {
            name:'Google',
            aliases:['google']
        })

        MERGE (:TechCompany {
            name:'Amazon',
            aliases:['amazon']
        })

        MERGE (:TechCompany {
            name:'Meta',
            aliases:['meta']
        })

        MERGE (:TechCompany {
            name:'Apple',
            aliases:['apple']
        })

        MERGE (:TechCompany {
            name:'Oracle',
            aliases:['oracle']
        })
        """)

        session.run("""
        MATCH (m:TechCompany {name:'Microsoft'})
        MATCH (a:CloudProvider {name:'Azure'})
        MERGE (m)-[:OWNS]->(a)

        MATCH (a:TechCompany {name:'Amazon'})
        MATCH (c:CloudProvider {name:'AWS'})
        MERGE (a)-[:OWNS]->(c)

        MATCH (g:TechCompany {name:'Google'})
        MATCH (c:CloudProvider {name:'Google Cloud'})
        MERGE (g)-[:OWNS]->(c)

        MATCH (o:TechCompany {name:'Oracle'})
        MATCH (c:CloudProvider {name:'Oracle Cloud'})
        MERGE (o)-[:OWNS]->(c)
        """)

        session.run("""
        MATCH (m:TechCompany {name:'Microsoft'})
        MATCH (o:AICompany {name:'OpenAI'})
        MERGE (m)-[:PARTNERS_WITH]->(o)

        MATCH (a:TechCompany {name:'Amazon'})
        MATCH (an:AICompany {name:'Anthropic'})
        MERGE (a)-[:PARTNERS_WITH]->(an)

        MATCH (g:TechCompany {name:'Google'})
        MATCH (an:AICompany {name:'Anthropic'})
        MERGE (g)-[:PARTNERS_WITH]->(an)
        """)

        session.run("""
        MATCH (o:AICompany {name:'OpenAI'})
        MATCH (az:CloudProvider {name:'Azure'})
        MERGE (o)-[:DEPENDS_ON]->(az)

        MATCH (an:AICompany {name:'Anthropic'})
        MATCH (aws:CloudProvider {name:'AWS'})
        MERGE (an)-[:DEPENDS_ON]->(aws)

        MATCH (c:AICompany {name:'Cohere'})
        MATCH (g:CloudProvider {name:'Google Cloud'})
        MERGE (c)-[:DEPENDS_ON]->(g)

        MATCH (az:CloudProvider {name:'Azure'})
        MATCH (n:Semiconductor {name:'NVIDIA'})
        MERGE (az)-[:DEPENDS_ON]->(n)

        MATCH (aws:CloudProvider {name:'AWS'})
        MATCH (n:Semiconductor {name:'NVIDIA'})
        MERGE (aws)-[:DEPENDS_ON]->(n)

        MATCH (g:CloudProvider {name:'Google Cloud'})
        MATCH (n:Semiconductor {name:'NVIDIA'})
        MERGE (g)-[:DEPENDS_ON]->(n)

        MATCH (n:Semiconductor {name:'NVIDIA'})
        MATCH (t:Semiconductor {name:'TSMC'})
        MERGE (n)-[:DEPENDS_ON]->(t)

        MATCH (t:Semiconductor {name:'TSMC'})
        MATCH (a:Semiconductor {name:'ASML'})
        MERGE (t)-[:DEPENDS_ON]->(a)
        """)

        session.run("""
        MATCH (a:Semiconductor {name:'ASML'})
        MATCH (t:Semiconductor {name:'TSMC'})
        MERGE (a)-[:SUPPLIES]->(t)

        MATCH (t:Semiconductor {name:'TSMC'})
        MATCH (n:Semiconductor {name:'NVIDIA'})
        MERGE (t)-[:SUPPLIES]->(n)

        MATCH (t:Semiconductor {name:'TSMC'})
        MATCH (amd:Semiconductor {name:'AMD'})
        MERGE (t)-[:SUPPLIES]->(amd)

        MATCH (t:Semiconductor {name:'TSMC'})
        MATCH (apple:TechCompany {name:'Apple'})
        MERGE (t)-[:SUPPLIES]->(apple)

        MATCH (n:Semiconductor {name:'NVIDIA'})
        MATCH (m:TechCompany {name:'Microsoft'})
        MERGE (n)-[:SUPPLIES]->(m)

        MATCH (n:Semiconductor {name:'NVIDIA'})
        MATCH (g:TechCompany {name:'Google'})
        MERGE (n)-[:SUPPLIES]->(g)

        MATCH (n:Semiconductor {name:'NVIDIA'})
        MATCH (meta:TechCompany {name:'Meta'})
        MERGE (n)-[:SUPPLIES]->(meta)

        MATCH (amd:Semiconductor {name:'AMD'})
        MATCH (g:TechCompany {name:'Google'})
        MERGE (amd)-[:SUPPLIES]->(g)

        MATCH (n:Semiconductor {name:'NVIDIA'})
        MATCH (t:Semiconductor {name:'TSMC'})
        MERGE (n)-[:SUPPLIED_BY]->(t)
        """)

        session.run("""
        MATCH (aws:CloudProvider {name:'AWS'})
        MATCH (an:AICompany {name:'Anthropic'})
        MERGE (aws)-[:HOSTS]->(an)

        MATCH (az:CloudProvider {name:'Azure'})
        MATCH (o:AICompany {name:'OpenAI'})
        MERGE (az)-[:HOSTS]->(o)

        MATCH (g:CloudProvider {name:'Google Cloud'})
        MATCH (c:AICompany {name:'Cohere'})
        MERGE (g)-[:HOSTS]->(c)

        MATCH (m:TechCompany {name:'Microsoft'})
        MATCH (az:CloudProvider {name:'Azure'})
        MERGE (m)-[:HOSTS]->(az)

        MATCH (a:TechCompany {name:'Amazon'})
        MATCH (aws:CloudProvider {name:'AWS'})
        MERGE (a)-[:HOSTS]->(aws)

        MATCH (g:TechCompany {name:'Google'})
        MATCH (gc:CloudProvider {name:'Google Cloud'})
        MERGE (g)-[:HOSTS]->(gc)

        MATCH (meta:TechCompany {name:'Meta'})
        MATCH (mai:AICompany {name:'Meta AI'})
        MERGE (meta)-[:HOSTS]->(mai)
        """)

        session.run("""
        MATCH (aws:CloudProvider {name:'AWS'})
        MATCH (usa:Country {name:'USA'})
        MERGE (aws)-[:LOCATED_IN]->(usa)

        MATCH (intel:Semiconductor {name:'Intel'})
        MATCH (usa:Country {name:'USA'})
        MERGE (intel)-[:LOCATED_IN]->(usa)

        MATCH (m:TechCompany {name:'Microsoft'})
        MATCH (usa:Country {name:'USA'})
        MERGE (m)-[:LOCATED_IN]->(usa)

        MATCH (g:TechCompany {name:'Google'})
        MATCH (usa:Country {name:'USA'})
        MERGE (g)-[:LOCATED_IN]->(usa)

        MATCH (a:TechCompany {name:'Amazon'})
        MATCH (usa:Country {name:'USA'})
        MERGE (a)-[:LOCATED_IN]->(usa)

        MATCH (t:Semiconductor {name:'TSMC'})
        MATCH (tw:Country {name:'Taiwan'})
        MERGE (t)-[:LOCATED_IN]->(tw)

        MATCH (s:Semiconductor {name:'Samsung'})
        MATCH (k:Country {name:'South Korea'})
        MERGE (s)-[:LOCATED_IN]->(k)

        MATCH (asml:Semiconductor {name:'ASML'})
        MATCH (n:Country {name:'Netherlands'})
        MERGE (asml)-[:LOCATED_IN]->(n)
        """)

        session.run("""
        MATCH (n:Semiconductor {name:'NVIDIA'})
        MATCH (aws:CloudProvider {name:'AWS'})
        MERGE (n)-[:AFFECTS]->(aws)
        """)

        session.run(
            """
            UNWIND $coords AS item
            MATCH (n {name: item.name})
            SET n.lat = item.lat,
                n.lng = item.lng,
                n.location = item.location
            """,
            coords=NODE_COORDINATES,
        )
    validate_graph()

    print("Graph seeded successfully.")