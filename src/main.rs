use std::io::{self, Read};

fn main() {
    if let Err(err) = run() {
        eprintln!("{err}");
        std::process::exit(1);
    }
}

fn run() -> Result<(), Box<dyn std::error::Error>> {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input)?;

    if input.trim().is_empty() {
        return Err("expected JSON input on stdin".into());
    }

    let mut formatter = fracturedjson::Formatter::new();
    let output = formatter.reformat(&input, 0)?;

    print!("{output}");
    Ok(())
}
