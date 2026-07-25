from app.database.neo4j import neo4j_conn
from app.graph.graph_validator import validate_graph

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
    validate_graph()

    print("Graph seeded successfully.")